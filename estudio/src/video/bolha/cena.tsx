// Cenários do Short "bolha": a cena 3D azul-noite (luz fria, recorte quente âmbar), as luzinhas frias desfocadas em 3D
// (bokeh com profundidade, atrás de tudo) e o MUNDO DO PALITO (S01, S09): piso azul-noite, o Palito recortado (SVG,
// billboard: a cabeça presa a um ponto 3D), o PÉ DE VIDRO erguido na frente dele (camada 3D da frente), a AGULHA de aço
// numa camada ortográfica (px) e o PUNHO por cima, segurando a agulha.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, lente } from "../../kit/banho/base";
import { Overlay3D, px } from "../../kit/pele/espinha";
import { Agulha, CBo, PeVidro, PisoNoite, c01, dirMundo, hash, mat, mix, ondeBolha, peMundo, pinta, type PeEstado } from "../../kit/pele/bolha";
import { EXPR, POSE, PalitoG, PunhoPalito, alcance, type ExprPalito, type PosePalito } from "../../kit/Palito";
import { Svg } from "./comum";

export const PI = Math.PI;

// ---------- bokeh 3D: luzinhas frias desfocadas, longe, atrás de tudo (testam profundidade, nunca cobrem a cena) ----------
const texBok = () => pinta("boBok", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,0.95)"); r.addColorStop(0.45, "rgba(255,255,255,0.55)"); r.addColorStop(0.7, "rgba(255,255,255,0.12)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const BOK = Array.from({ length: 34 }, (_, i) => ({ a: 2 * PI * hash(i, 1), y: -1.5 + 5 * hash(i, 2), R: 7 + 5 * hash(i, 3), r: 0.25 + 0.55 * hash(i, 4), op: 0.16 + 0.26 * hash(i, 5), cor: hash(i, 6) < 0.25 ? "#B9A6E8" : hash(i, 6) < 0.7 ? "#9ED6F7" : "#7C8FD6", per: [90, 102, 153][i % 3] }));
export const Bokeh: React.FC<{ c: Vec3; fase: number; esc?: number; op?: number }> = ({ c, fase, esc = 1, op = 1 }) => (<group position={c} scale={esc}>
  {BOK.map((b, i) => { const ph = (2 * PI * fase) / b.per + i, m = mat(`boBokM${i}`, () => new THREE.SpriteMaterial({ map: texBok(), transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false })) as THREE.SpriteMaterial;
    m.color.set(b.cor); m.opacity = op * b.op * (0.85 + 0.15 * Math.sin(ph));
    return <sprite key={i} position={[b.R * Math.sin(b.a) + 0.12 * Math.sin(ph), b.y + 0.1 * Math.cos(ph * 0.7), b.R * Math.cos(b.a)]} scale={[2 * b.r, 2 * b.r, 1]} material={m} renderOrder={-5} />; })}
</group>);

/** cena 3D opaca azul-noite: luz-chave fria, contraluz âmbar (o recorte quente), névoa azul longe */
export const CenaBo: React.FC<{ cam: Cam; alvo?: Vec3; area?: number; children: React.ReactNode; quente?: number; chave?: number; nevoa?: [number, number] | null; fundo?: string }> = ({ cam, alvo = [0, 0, 0], area = 2, children, quente = 1, chave = 0.85, nevoa = null, fundo = CBo.noite }) => (
  <CenaB cam={cam} alvo={alvo} area={area} fundo={fundo} chave={chave} amb={0.9} rim={0.9 * quente} corChave="#E4ECFF" corRim="#FFC27A" hemi={["#DCE6FF", "#141C36"]} corAmb="#C8D4F0" nevoa={nevoa}>{children}</CenaB>
);
/** vinheta fria e borda quente suave (CSS, sem mancha: gradientes largos) */
export const Vinheta: React.FC<{ quente?: number }> = ({ quente = 1 }) => (<>
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(6,10,26,0.45) 100%)` }} />
  <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(255,190,110,${0.06 * quente}) 0%, rgba(0,0,0,0) 30%)` }} />
</>);

// =====================================================================================================================
// O MUNDO DO PALITO (S01, S09)
// =====================================================================================================================
export const DW = 0.5;
/** a cabeça do Palito (m): ele fica de pé no piso (y = 0) */
export const CAB: Vec3 = [0, 1.0, 0];
/** olhos ARREGALADOS olhando para baixo (para a bolha, à direita), sobrancelhas de susto, boca pequena em O */
const N0 = EXPR.neutro;
export const ARREG: ExprPalito = { ...N0, palE: 0, palD: 0, abre: 1.22, pup: 0.48, oxE: 0.55, oyE: 0.85, oxD: 0.55, oyD: 0.85, sobE: 7, sobD: 7, syE: -0.1, syD: -0.1, bw: 0.12, ba: 0.55, bs: 0, tuf: 0.75 };
export const CURIOSO: ExprPalito = { ...N0, palE: 0.08, palD: 0.08, pup: 0.95, oxE: 0.5, oyE: 0.7, oxD: 0.5, oyD: 0.7, sobE: -6, sobD: 4, syE: -0.04, syD: -0.02, bw: 0.14, ba: 0.15, bs: 0.05 };
export const HESITA: ExprPalito = { ...N0, palE: 0.15, palD: 0.15, pup: 0.9, oxE: 0.4, oyE: 0.55, oxD: 0.4, oyD: 0.55, sobE: 14, sobD: 14, syE: 0.0, syD: 0.0, bw: 0.18, ba: 0.0, bs: -0.35, bt: -4 };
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
export const D_CLOSE = 790, X_CLOSE = 470, Y_CLOSE = 850;
const EL = (13 * PI) / 180, YAW = (-4 * PI) / 180;
export const CAM_CLOSE: Cam = camMirada(CAB, (960 * DW) / (Math.tan((lente(50) * PI) / 360) * D_CLOSE), YAW, EL, 50, X_CLOSE, Y_CLOSE);

/** ponto do mundo que cai no pixel (x, y) da câmera `cam` a `prof` m de profundidade (inverso de projetar) */
export const desprojetar = (cam: Cam, x: number, y: number, prof: number): Vec3 => {
  const F = new THREE.Vector3(...cam.alvo).sub(new THREE.Vector3(...cam.pos)).normalize(), R = new THREE.Vector3().crossVectors(F, new THREE.Vector3(0, 1, 0)).normalize(), U = new THREE.Vector3().crossVectors(R, F);
  const th = Math.tan(((cam.fov ?? 30) * PI) / 360), nx = (x / 1080) * 2 - 1, ny = 1 - (y / 1920) * 2;
  const v = F.clone().add(R.multiplyScalar(nx * th * (1080 / 1920))).add(U.multiplyScalar(ny * th)).multiplyScalar(prof).add(new THREE.Vector3(...cam.pos));
  return [v.x, v.y, v.z];
};
/** o pé de vidro ERGUIDO (quadro 0): o calcanhar com a bolha virado para a câmera (3/4), dedos para trás e à direita,
 *  o tornozelo inclinado para longe da câmera; posição resolvida para a bolha cair em (BOLHA_X, BOLHA_Y) no close */
export const PE_S = 1.0;
export const PE_ROT: Vec3 = [-0.1, -(PI - 0.6), 0.08];
export const BOLHA_X = 670, BOLHA_Y = 1350, PROF_PE = 1.3;
export const PE_POS: Vec3 = (() => { const alvo = desprojetar(CAM_CLOSE, BOLHA_X, BOLHA_Y, PROF_PE), b = peMundo(ondeBolha().p, [0, 0, 0], PE_ROT, PE_S); return [alvo[0] - b[0], alvo[1] - b[1], alvo[2] - b[2]]; })();
/** o pé no chão (antes de erguer, S09): ao lado do pé direito do Palito */
export const PE_POS_CHAO: Vec3 = [0.2, 0.0, 0.06];
export const PE_ROT_CHAO: Vec3 = [0, -(PI - 0.6), 0];
export const BOLHA_G = { R: 0.029, H: 0.026 };
/** onde a bolha (centro da base) e o tornozelo do pé ficam no mundo */
export const pePontos = (pos: Vec3, rot: Vec3) => { const ob = ondeBolha(); return { bolha: peMundo(ob.p, pos, rot, PE_S), n: dirMundo(ob.n, rot), tornozelo: peMundo([0, 0.12, 0.012], pos, rot, PE_S) }; };

export type AgBolha = { modo: "bolha"; gap: number; ang: number; L: number };
export type AgMao = { modo: "mao"; maoD: [number, number]; ang: number; L: number };
export type Ag = AgBolha | AgMao | { modo: "mix"; de: AgBolha | AgMao; para: AgBolha | AgMao; k: number };
export type EstPal = {
  cam: Cam; t: number; fase: number;
  /** o Palito: cabeça (m), expressão, pose, piscada, deslocamento (px) e escala extra; `pal` null = sem Palito */
  pal: { cab: Vec3; expr: ExprPalito; pose?: PosePalito; pisca?: number; dx?: number; dy?: number; escala?: number; corpo?: boolean };
  /** o pé: posição/rotação no mundo e estado (bolha, curativo); a perna direita do Palito vai até o tornozelo */
  pe: { pos: Vec3; rot: Vec3; e: PeEstado };
  /** a agulha: a ponta fica a `gap` px da bolha (na direção `ang`, graus na tela) ou presa à mão `maoD` (em D, relativo à cabeça) */
  agulha: Ag;
  /** luz âmbar da bolha 0–1 */ luzB?: number;
};
/** a mão (px) e a ponta da agulha (px) */
export const agulhaPx = (ag: Ag, h: { x: number; y: number; D: number }, bolhaPx: { x: number; y: number; r: number }): { ponta: [number, number]; mao: [number, number] } => {
  if (ag.modo === "mix") { const a = agulhaPx(ag.de, h, bolhaPx), b = agulhaPx(ag.para, h, bolhaPx), k = ag.k; return { ponta: [mix(a.ponta[0], b.ponta[0], k), mix(a.ponta[1], b.ponta[1], k)], mao: [mix(a.mao[0], b.mao[0], k), mix(a.mao[1], b.mao[1], k)] }; }
  const a = (ag.ang * PI) / 180, u: [number, number] = [Math.cos(a), Math.sin(a)], L = ag.L * h.D;
  if (ag.modo === "bolha") { const ponta: [number, number] = [bolhaPx.x + u[0] * (bolhaPx.r + ag.gap), bolhaPx.y + u[1] * (bolhaPx.r + ag.gap)]; return { ponta, mao: [ponta[0] + u[0] * L, ponta[1] + u[1] * L] }; }
  const mao: [number, number] = [h.x + ag.maoD[0] * h.D, h.y + ag.maoD[1] * h.D]; return { mao, ponta: [mao[0] - u[0] * L, mao[1] - u[1] * L] };
};
export const CenaPalito: React.FC<{ e: EstPal; extra?: React.ReactNode }> = ({ e, extra }) => {
  const h0 = cabTela(e.cam, e.pal.cab), D = h0.D * (e.pal.escala ?? 1), x = h0.x + (e.pal.dx ?? 0), y = h0.y + (e.pal.dy ?? 0), h = { x, y, D };
  const pp = pePontos(e.pe.pos, e.pe.rot), qb = projetar(e.cam, pp.bolha), rB = (e.pe.e.bolha?.R ?? BOLHA_G.R) * PE_S * qb.ppu;
  const ag = agulhaPx(e.agulha, h, { x: qb.x, y: qb.y, r: rB });
  const qt = projetar(e.cam, pp.tornozelo);
  // perna direita (do espectador) até o tornozelo do pé de vidro; o braço direito segura a agulha
  const resp = 1 + 0.02 * Math.sin((2 * PI * e.t) / 1.6), hipY = 1.2 + 0.7 * (resp - 1);
  const alvoPe: [number, number] = [(qt.x - x) / D, (qt.y - y) / D + hipY];
  const pD = alcance([0, 0], alvoPe, 0.4, 0.4, -1);
  const pose: PosePalito = { ...(e.pal.pose ?? POSE.emPe), pD };
  const alvoD: [number, number] = [(ag.mao[0] - x) / D, (ag.mao[1] - y) / D];
  const luzB = e.luzB ?? 1, q0 = projetar(e.cam, [e.pal.cab[0], 0, e.pal.cab[2]]);
  return (<AbsoluteFill>
    <CenaBo cam={e.cam} alvo={[0, 0.6, 0]} area={1.6} quente={0.8}>
      <Bokeh c={[0, 0, 0]} fase={e.fase} />
      <PisoNoite y={0} r={5} />
    </CenaBo>
    <Svg>
      {q0.prof > 0.05 && e.pal.corpo !== false ? <ellipse cx={q0.x} cy={q0.y} rx={0.62 * D} ry={0.09 * D} fill="#000000" opacity={0.3} /> : null}
      <PalitoG x={x} y={y} D={D} ancora="cabeca" expr={e.pal.expr} pose={pose} t={e.t} piscaAuto semente={0.73} pisca={e.pal.pisca ?? 0} alvoD={alvoD} cotD={1} corpo={e.pal.corpo !== false} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punho="D" punhoPx={Math.max(46, 0.18 * D)} />
      {/* recorte frio à esquerda e quente (âmbar, vindo da bolha) embaixo à direita */}
      <path d={`M ${x + 0.5 * D * Math.cos(2.5)} ${y + 0.5 * D * Math.sin(2.5)} A ${0.5 * D} ${0.5 * D} 0 0 1 ${x + 0.5 * D * Math.cos(4.0)} ${y + 0.5 * D * Math.sin(4.0)}`} fill="none" stroke="#A9CCFF" strokeWidth={Math.max(3, 0.012 * D)} strokeLinecap="round" opacity={0.5} />
      <path d={`M ${x + 0.5 * D * Math.cos(-0.35)} ${y + 0.5 * D * Math.sin(-0.35)} A ${0.5 * D} ${0.5 * D} 0 0 1 ${x + 0.5 * D * Math.cos(1.25)} ${y + 0.5 * D * Math.sin(1.25)}`} fill="none" stroke="#FFC77A" strokeWidth={Math.max(3, 0.014 * D)} strokeLinecap="round" opacity={0.35 + 0.3 * luzB} />
    </Svg>
    {/* o pé de vidro na frente do Palito (camada 3D transparente, material sem transmissão) */}
    <CenaB cam={e.cam} transparente fundo={null} chave={0.9} amb={0.95} rim={1.0} corChave="#E4ECFF" corRim="#FFC27A" hemi={["#DCE6FF", "#141C36"]} corAmb="#C8D4F0">
      <pointLight position={[pp.bolha[0] + pp.n[0] * 0.08, pp.bolha[1] + pp.n[1] * 0.08, pp.bolha[2] + pp.n[2] * 0.08]} intensity={0.9 * luzB} distance={0.9} decay={1.2} color={CBo.ambar} />
      <PeVidro p={e.pe.pos} rot={e.pe.rot} s={PE_S} e={{ ...e.pe.e, t: e.t }} k="pal" mat2={peFrente()} barato />
      {extra}
    </CenaB>
    {/* a agulha (px) e o punho por cima, segurando */}
    <Overlay3D quente={0.6} frio={1.1}>
      <Agulha p={px(ag.ponta[0], ag.ponta[1], 80)} dir={[ag.mao[0] - ag.ponta[0], -(ag.mao[1] - ag.ponta[1]), 0]} L={Math.hypot(ag.mao[0] - ag.ponta[0], ag.mao[1] - ag.ponta[1]) * 1.06} r={Math.max(3.2, 0.0075 * D)} k="pal" />
    </Overlay3D>
    <Svg><PunhoPalito x={ag.mao[0]} y={ag.mao[1]} r={Math.max(46, 0.18 * D) / 2} ang={Math.atan2(ag.mao[0] - x, ag.mao[1] - (y + 0.6 * D))} /></Svg>
  </AbsoluteFill>);
};
/** o pé na camada da frente: vidro pêssego sem transmissão (translúcido, deixa ver o Palito atrás de leve) */
export const peFrente = () => mat("boPeFrente", () => new THREE.MeshPhysicalMaterial({ color: CBo.pessego, transparent: true, opacity: 0.93, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.7, sheenColor: new THREE.Color(CBo.pessegoL), sheenRoughness: 0.35, emissive: new THREE.Color(CBo.pessegoF), emissiveIntensity: 0.16 })) as THREE.MeshPhysicalMaterial;
export { c01, mix };
