// Cenários do Short "pele pendurada": a cena 3D azul-noite (luz fria), as luzinhas frias desfocadas em 3D (bokeh atrás
// de tudo) e o MUNDO DO PALITO (S01, S10): piso azul-noite, o Palito recortado (SVG, billboard: a cabeça presa a um
// ponto 3D), o DEDO DE VIDRO pêssego erguido na frente dele (camada 3D da frente, preso no mundo: o mesmo na S01 e na
// S10, para o loop fechar), o punho esquerdo segurando a base do dedo e a PINÇA 2D (punho + polegar + indicador)
// beliscando a pelinha ao lado da unha.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, lente } from "../../kit/banho/base";
import { CBo, PisoNoite, c01, hash, mat, mix, pinta } from "../../kit/pele/bolha";
import { POSE, PalitoG, PunhoPalito, type ExprPalito, type PosePalito, EXPR } from "../../kit/Palito";
import { CM, DEDO_R, DedoVidro, PincaPalito, Suor, dedoMundo, pelPonto, punhoPinca, type DedoEstado, type PelEstado } from "../../kit/maos/base";
import { Svg } from "./comum";

export const PI = Math.PI;

// ---------- bokeh 3D: luzinhas frias desfocadas, longe, atrás de tudo (períodos 60/75/100 quadros: dividem 1500) ----------
const texBok = () => pinta("peBok", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,0.95)"); r.addColorStop(0.45, "rgba(255,255,255,0.55)"); r.addColorStop(0.7, "rgba(255,255,255,0.12)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const BOK = Array.from({ length: 34 }, (_, i) => ({ a: 2 * PI * hash(i, 1), y: -1.5 + 5 * hash(i, 2), R: 7 + 5 * hash(i, 3), r: 0.25 + 0.55 * hash(i, 4), op: 0.16 + 0.26 * hash(i, 5), cor: hash(i, 6) < 0.25 ? "#B9A6E8" : hash(i, 6) < 0.7 ? "#9ED6F7" : "#7C8FD6", per: [60, 75, 100][i % 3] }));
export const Bokeh: React.FC<{ c: Vec3; fase: number; esc?: number; op?: number }> = ({ c, fase, esc = 1, op = 1 }) => (<group position={c} scale={esc}>
  {BOK.map((b, i) => { const ph = (2 * PI * fase) / b.per + i, m = mat(`peBokM${i}`, () => new THREE.SpriteMaterial({ map: texBok(), transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false })) as THREE.SpriteMaterial;
    m.color.set(b.cor); m.opacity = op * b.op * (0.85 + 0.15 * Math.sin(ph));
    return <sprite key={i} position={[b.R * Math.sin(b.a) + 0.12 * Math.sin(ph), b.y + 0.1 * Math.cos(ph * 0.7), b.R * Math.cos(b.a)]} scale={[2 * b.r, 2 * b.r, 1]} material={m} renderOrder={-5} />; })}
</group>);

/** cena 3D opaca azul-noite: luz-chave fria, contraluz pêssego claro suave, névoa azul longe */
export const CenaBo: React.FC<{ cam: Cam; alvo?: Vec3; area?: number; children: React.ReactNode; quente?: number; chave?: number; nevoa?: [number, number] | null; fundo?: string }> = ({ cam, alvo = [0, 0, 0], area = 2, children, quente = 0.7, chave = 0.9, nevoa = null, fundo = CBo.noite }) => (
  <CenaB cam={cam} alvo={alvo} area={area} fundo={fundo} chave={chave} amb={0.95} rim={0.9 * quente} corChave="#E4ECFF" corRim="#FFE2CC" hemi={["#DCE6FF", "#141C36"]} corAmb="#C8D4F0" nevoa={nevoa}>{children}</CenaB>
);
/** vinheta fria (CSS, gradiente largo) */
export const Vinheta: React.FC = () => (<AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(6,10,26,0.45) 100%)` }} />);

// =====================================================================================================================
// O MUNDO DO PALITO (S01, S10)
// =====================================================================================================================
export const DW = 0.5;
export const CAB: Vec3 = [0, 1.0, 0];
const N0 = EXPR.neutro;
/** CARETA DE DOR ANTECIPADA: olhos meio fechados, pupilas pequenas, sobrancelhas franzidas, dentes cerrados */
export const CARETA: ExprPalito = { ...N0, palE: 0.55, palD: 0.6, pup: 0.45, oxE: 0.45, oyE: 0.75, oxD: 0.45, oyD: 0.75, sobE: -16, sobD: -16, syE: 0.025, syD: 0.025, bw: 0.24, ba: 0.4, bs: -0.25, den: 1, tuf: 0.4 };
/** mais apertada (range os dentes) */
export const CARETA2: ExprPalito = { ...CARETA, palE: 0.75, palD: 0.78, pup: 0.38, sobE: -22, sobD: -22, syE: 0.035, syD: 0.035, bw: 0.27, ba: 0.5, bs: -0.4, bt: -4, boch: 0.6 };
/** olhando a mão (curioso) e hesitando */
export const OLHA: ExprPalito = { ...N0, palE: 0.1, palD: 0.1, pup: 0.95, oxE: 0.55, oyE: 0.8, oxD: 0.55, oyD: 0.8, sobE: -4, sobD: 6, syE: -0.03, syD: -0.02, bw: 0.13, ba: 0.1, bs: 0 };
export const HESITA: ExprPalito = { ...N0, palE: 0.2, palD: 0.2, pup: 0.85, oxE: 0.5, oyE: 0.75, oxD: 0.5, oyD: 0.75, sobE: 14, sobD: 14, bw: 0.18, ba: 0.0, bs: -0.35, bt: -4 };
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
/** o close do quadro 0 (lente 50 mm): cabeça com D_CLOSE px (≥ 40% da altura), centro em (X_CLOSE, Y_CLOSE) */
export const D_CLOSE = 800, X_CLOSE = 520, Y_CLOSE = 780;
const EL = (12 * PI) / 180, YAW = (-4 * PI) / 180;
export const CAM_CLOSE: Cam = camMirada(CAB, (960 * DW) / (Math.tan((lente(50) * PI) / 360) * D_CLOSE), YAW, EL, 50, X_CLOSE, Y_CLOSE);
/** o plano inteiro da S10 (lente 32 mm): o Palito inteiro, pés acima da legenda */
export const CAM_LARGA: Cam = camMirada(CAB, 3.2, (6 * PI) / 180, (9 * PI) / 180, 32, 540, 700);

/** ponto do mundo que cai no pixel (x, y) da câmera `cam` a `prof` m de profundidade (inverso de projetar) */
export const desprojetar = (cam: Cam, x: number, y: number, prof: number): Vec3 => {
  const F = new THREE.Vector3(...cam.alvo).sub(new THREE.Vector3(...cam.pos)).normalize(), R = new THREE.Vector3().crossVectors(F, new THREE.Vector3(0, 1, 0)).normalize(), U = new THREE.Vector3().crossVectors(R, F);
  const th = Math.tan(((cam.fov ?? 30) * PI) / 360), nx = (x / 1080) * 2 - 1, ny = 1 - (y / 1920) * 2;
  const v = F.clone().add(R.multiplyScalar(nx * th * (1080 / 1920))).add(U.multiplyScalar(ny * th)).multiplyScalar(prof).add(new THREE.Vector3(...cam.pos));
  return [v.x, v.y, v.z];
};
// ---------- o dedo de vidro no mundo: a ponta da unha no pixel (DEDO_X, DEDO_Y) do close, a 1,3 m da câmera ----------
export const DEDO_S = 6.5, DEDO_COMP = 3.4, PROF_DEDO = 1.3, DEDO_X = 600, DEDO_Y = 1085;
/** o dedo de pé, levemente inclinado (a ponta para a esquerda e para trás), o dorso (unha) virado para a câmera */
export const DEDO_ROT: Vec3 = [-0.3, -0.62, 0.08];
export const DEDO_POS: Vec3 = (() => { const alvo = desprojetar(CAM_CLOSE, DEDO_X, DEDO_Y, PROF_DEDO), b = dedoMundo([0, 0, 0], [0, 0, 0], DEDO_ROT, DEDO_S); return [alvo[0] - b[0], alvo[1] - b[1], alvo[2] - b[2]]; })();
/** pontos do dedo no mundo: a base (onde o punho segura), a ponta solta da pelinha e a raiz da pelinha */
export const dedoPontos = (pel: PelEstado, pos: Vec3 = DEDO_POS, rot: Vec3 = DEDO_ROT) => ({
  base: dedoMundo([0, -(DEDO_COMP + 0.55) * DEDO_R, 0.6 * DEDO_R], pos, rot, DEDO_S),
  ponta: dedoMundo(m3s(pelPonto(pel, 0), pelPonto(pel, 1), ESC_PEL), pos, rot, DEDO_S),
  raiz: dedoMundo(pelPonto(pel, 0), pos, rot, DEDO_S),
});

/** a pelinha do close é desenhada 1,6× maior (em volta da raiz) */
export const ESC_PEL = 1.6;
const m3s = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export type EstPal = {
  cam: Cam; t: number; fase: number;
  /** o Palito: cabeça (m), expressão, pose, piscada, deslocamento (px) e escala extra */
  pal: { cab: Vec3; expr: ExprPalito; pose?: PosePalito; pisca?: number; dx?: number; dy?: number; escala?: number; suor?: number; molhado?: number };
  /** o dedo de vidro: estado (pelinha, contorno) e deslocamento extra no mundo (m) */
  dedo: { e: DedoEstado; pel: PelEstado; dpos?: Vec3 };
  /** a pinça 2D: `k` 1 = na ponta da pelinha; 0 = a mão solta em `maoD` (D, relativo à cabeça) */
  pinca: { k: number; maoD: [number, number]; abre: number; aperta: number; ang: number };
};
export const PINCA_ANG = PI + 0.42;
export const CenaPalito: React.FC<{ e: EstPal }> = ({ e }) => {
  const h0 = cabTela(e.cam, e.pal.cab), D = h0.D * (e.pal.escala ?? 1), x = h0.x + (e.pal.dx ?? 0), y = h0.y + (e.pal.dy ?? 0);
  const dp = e.dedo.dpos ?? [0, 0, 0], pos: Vec3 = [DEDO_POS[0] + dp[0], DEDO_POS[1] + dp[1], DEDO_POS[2] + dp[2]];
  const pts = dedoPontos(e.dedo.pel, pos), qBase = projetar(e.cam, pts.base), qPonta = projetar(e.cam, pts.ponta);
  const R = Math.max(23, 0.07 * D);
  // a ponta da pinça: na pelinha (k = 1) ou solta perto da mão; o punho da pinça fica atrás da ponta
  const k = c01(e.pinca.k), solta: [number, number] = [x + e.pinca.maoD[0] * D, y + e.pinca.maoD[1] * D];
  const ponta: [number, number] = [mix(solta[0], qPonta.x, k), mix(solta[1], qPonta.y, k)];
  const pu = punhoPinca(ponta, e.pinca.ang, R);
  const resp = 1 + 0.02 * Math.sin((2 * PI * e.t) / 1.5);
  const alvoD: [number, number] = [(pu[0] - x) / D, (pu[1] - y) / D];
  const alvoE: [number, number] = [(qBase.x - x) / D, (qBase.y - y) / D];
  const q0 = projetar(e.cam, [e.pal.cab[0], 0, e.pal.cab[2]]);
  const pose: PosePalito = e.pal.pose ?? POSE.emPe;
  return (<AbsoluteFill>
    <CenaBo cam={e.cam} alvo={[0, 0.6, 0]} area={1.6} quente={0.6}>
      <Bokeh c={[0, 0, 0]} fase={e.fase} />
      <PisoNoite y={0} r={5} />
    </CenaBo>
    <Svg>
      {q0.prof > 0.05 ? <ellipse cx={q0.x} cy={q0.y} rx={0.62 * D} ry={0.09 * D * resp} fill="#000000" opacity={0.3} /> : null}
      <PalitoG x={x} y={y} D={D} ancora="cabeca" expr={e.pal.expr} pose={pose} t={e.t} piscaAuto semente={0.41} pisca={e.pal.pisca ?? 0} alvoD={alvoD} alvoE={alvoE} cotD={1} cotE={1} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punho="ED" punhoPx={Math.max(46, 2 * R)} tufoMolhado={e.pal.molhado ?? 0} tufoPorCima={(e.pal.molhado ?? 0) > 0.01} />
      <path d={`M ${x + 0.5 * D * Math.cos(2.5)} ${y + 0.5 * D * Math.sin(2.5)} A ${0.5 * D} ${0.5 * D} 0 0 1 ${x + 0.5 * D * Math.cos(4.0)} ${y + 0.5 * D * Math.sin(4.0)}`} fill="none" stroke="#A9CCFF" strokeWidth={Math.max(3, 0.012 * D)} strokeLinecap="round" opacity={0.5} />
      <Suor x={x} y={y} D={D} k={0} op={e.pal.suor ?? 0} />
    </Svg>
    {/* o dedo de vidro na frente do Palito (camada 3D transparente, material sem transmissão) */}
    <CenaB cam={e.cam} transparente fundo={null} chave={0.95} amb={1.0} rim={0.9} corChave="#E4ECFF" corRim="#FFE2CC" hemi={["#DCE6FF", "#141C36"]} corAmb="#C8D4F0">
      <pointLight position={[pts.raiz[0] + 0.12, pts.raiz[1] + 0.05, pts.raiz[2] + 0.2]} intensity={0.12 + 0.18 * (e.dedo.e.contorno ?? 0)} distance={0.6} decay={0} color={CM.coralL} />
      <DedoVidro p={pos} rot={DEDO_ROT} s={DEDO_S} comp={DEDO_COMP} e={{ ...e.dedo.e, pel: e.dedo.pel, escPel: ESC_PEL }} k="pal" barato sombra={false} />
    </CenaB>
    {/* o punho esquerdo segurando a base do dedo e a pinça 2D por cima */}
    <Svg>
      <PunhoPalito x={qBase.x} y={qBase.y} r={R} ang={0.2} />
      <PincaPalito ponta={ponta} ang={e.pinca.ang} R={R} abre={e.pinca.abre} aperta={e.pinca.aperta} />
    </Svg>
  </AbsoluteFill>);
};
export { c01, mix };
