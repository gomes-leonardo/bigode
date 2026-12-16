// Kit "quarto" (Short da paralisia do sono): peças 3D novas, em metros, estilizadas (maquete, vidro, luz suave, sem terror),
// todas função fechada dos parâmetros (o quadro entra só como número; semente fixa; nada guarda estado entre quadros).
//  · PORTA de maquete (batente, folha entreaberta, fresta escura) para a parede do fundo do Quarto do kit sono.
//  · PRESENÇA: silhueta translúcida LILÁS em forma de fumaça (sem rosto; puffs instanciados virados para a câmera) que se
//    forma, engrossa e se inclina. Discreta: nunca monstro.
//  · TRAVAS de luz coral (cintas finas) em volta dos membros do Palito 2D (camada ortográfica em px) + pontos dos membros.
//  · CORPO DE VIDRO em pé (silhueta cinza-azulada) com cabeça de vidro e CÉREBRO que acende em menta, coluna de vértebras,
//    LINHAS DE LUZ menta (cérebro → coluna → braços e pernas), MÚSCULOS que escurecem, ALAVANCA liga/desliga sem texto com
//    luzinha coral e CADEADOS de vidro coral que fecham.
//  · BALÃO DE SONHO de vidro (bolinhas + bolha) com nuvens amareladas; FANTASMA tracejado coral (2D, SVG) e abajur tracejado.
//  · LINHA DO TEMPO: duas trilhas de vidro, interruptor de OLHO que acende em menta, VÃO coral, cadeados nas trilhas.
//  · GRADE 10×10 de bonequinhos de vidro (instâncias, semente fixa), oito acesos em manteiga; ESCUDO menta.
//  · LUA de vidro (crescente) e traço menta entre relógios; SETAS de ar menta.
//  · CONSULTÓRIO: mesa de maquete, ESTETOSCÓPIO de vidro, PRANCHETA de vidro sem texto e VISTO menta que se desenha.
import React from "react";
import * as THREE from "three";
import { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta, std } from "../banho/base";
import { Halo3D, acende, caixa, capsula, cil, matE } from "../sono/base";
import { CerebroVidro, Seg, curva } from "../sono/espasmo";
import { TuboAte } from "../sono/props";
import { extrude, suave } from "../anatomia/base";
import { POSE, PROP, type PosePalito } from "../Palito";
import type { Vec3 } from "../Planeta3D";

export { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta, std, Halo3D, acende, caixa, capsula, cil, matE, CerebroVidro, Seg, curva, TuboAte };
export const PI = Math.PI;
type P2 = [number, number];

// ---------- cores reservadas (nunca trocam de dono) ----------
export const CQ = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A55",
  /** cérebro acordado, ar, proteção, dica, vistos */ menta: "#A8F0C6", mentaF: "#3FAF7E", mentaE: "#1E5E46",
  /** travas, cadeados, alerta, o vão */ coral: "#E0533F", coralL: "#F4A08F", coralE: "#7A2418",
  /** só a presença */ lilas: "#8E86C9", lilasL: "#C9C3EC", lilasE: "#4B4578",
  /** o sonho, os oito acesos, textos de apoio */ mant: "#FFD45C", mantL: "#FFF0B8",
  /** suor e luz fria */ ceu: "#8FD3F4", ceuL: "#D6F0FC",
  /** corpo desligado */ cinza: "#7D8CA8", cinzaE: "#4A5670", cinzaL: "#B3C0D8",
  vidro: "#C9D6EE", vidroL: "#E4ECFA", quente: "#FFC27A", quenteL: "#FFE3B8", madeira: "#4A3424", madeiraF: "#33231A", traco: "#2A1C12",
} as const;

// ---------- materiais ----------
const fis = (k: string, o: THREE.MeshPhysicalMaterialParameters) => mat(`qq${k}`, () => new THREE.MeshPhysicalMaterial(o)) as THREE.MeshPhysicalMaterial;
/** vidro transparente barato (sem transmissão) */
export const vidroQ = (k: string, cor: string = CQ.vidro, op = 0.3, emis = 0.1) => { const m = fis(`v${k}`, { color: cor, transparent: true, opacity: op, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: emis }); m.opacity = op; return m; };
/** material que acende (emissivo ajustável por quadro) */
export const luzQ = (k: string, cor: string, i: number, op = 1) => acende(matE(`q${k}`, cor, { transparent: op < 1, depthWrite: op >= 1, roughness: 0.3, clearcoat: 1 }), i, cor, cor, op);
const texMacia = () => pinta("qqMacia", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,0.6)"); r.addColorStop(0.7, "rgba(255,255,255,0.15)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

// =====================================================================================================================
// PORTA de maquete (na parede do fundo x = −2,3 do Quarto do kit sono; `rotY` vira para a parede certa). `abre` 0–1.
// =====================================================================================================================
export const Porta: React.FC<{ p: Vec3; rotY?: number; abre?: number; s?: number }> = ({ p, rotY = PI / 2, abre = 0.12, s = 1 }) => {
  const W = 0.82, H = 2.02, mB = std("#22305A", 0.6), mF = fis("portaF", { color: "#2A3A66", roughness: 0.55, clearcoat: 0.3 });
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh geometry={G("qqFresta", () => new THREE.PlaneGeometry(W, H))} material={std("#05070F", 1)} position={[0, H / 2, 0.005]} />
    {[[-W / 2 - 0.04, H / 2, 0.08, H + 0.08], [W / 2 + 0.04, H / 2, 0.08, H + 0.08], [0, H + 0.04, W + 0.16, 0.08]].map(([x, y, w, h], i) => <mesh key={i} geometry={caixa(w, h, 0.1, 0.2, 2)} material={mB} position={[x, y, 0.04]} castShadow />)}
    <group position={[-W / 2, 0, 0.03]} rotation={[0, -1.25 * abre, 0]}>
      <mesh geometry={caixa(W - 0.01, H - 0.01, 0.045, 0.06, 2)} material={mF} position={[W / 2, H / 2, 0]} castShadow receiveShadow />
      <mesh geometry={caixa(W * 0.62, H * 0.3, 0.012, 0.3, 2)} material={std("#24345E", 0.6)} position={[W / 2, H * 0.72, 0.028]} />
      <mesh geometry={caixa(W * 0.62, H * 0.3, 0.012, 0.3, 2)} material={std("#24345E", 0.6)} position={[W / 2, H * 0.32, 0.028]} />
      <mesh geometry={bola(14)} material={std(CQ.quente, 0.3, 0.6)} position={[W - 0.09, H * 0.5, 0.05]} scale={0.028} />
    </group>
  </group>);
};

// =====================================================================================================================
// PRESENÇA (lilás, fumaça sem rosto). Puffs macios instanciados ao longo de uma coluna "de gente" (cabeça, ombros, tronco que
// afina para baixo), virados para a câmera (`qCam`). `forma` 0–1: os puffs sobem do chão e se juntam; `grossa` engrossa;
// `inclina` (rad) curva o topo na direção `dir` (x,z). Fases com períodos de 60/78/120/156 quadros (dividem 1560).
// =====================================================================================================================
const PUFFS = Array.from({ length: 64 }, (_, i) => {
  const u = hash(i, 71), y = 0.15 + 1.6 * Math.pow(u, 0.8);
  const larg = y > 1.5 ? 0.12 : y > 1.28 ? 0.26 : y > 0.9 ? 0.2 : 0.16 - 0.05 * (0.9 - y);
  const a = 2 * PI * hash(i, 72), r = larg * Math.sqrt(hash(i, 73));
  return { y, x: r * Math.cos(a), z: 0.6 * r * Math.sin(a), s: 0.16 + 0.16 * hash(i, 74) * (y > 1.45 ? 0.8 : 1.2), per: [60, 78, 120, 156][i % 4], ph: 2 * PI * hash(i, 75), cab: y > 1.45 };
});
export const Presenca: React.FC<{ p: Vec3; qCam: THREE.Quaternion; fase: number; forma?: number; grossa?: number; inclina?: number; dir?: [number, number]; op?: number; s?: number; k: string }> = ({ p, qCam, fase, forma = 1, grossa = 0, inclina = 0, dir = [1, 0], op = 1, s = 1, k }) => {
  if (op <= 0.003 || forma <= 0.003) return null;
  const m = mat(`qqPres${k}`, () => new THREE.MeshBasicMaterial({ map: texMacia(), color: CQ.lilas, transparent: true, depthWrite: false, opacity: 0.2 })) as THREE.MeshBasicMaterial;
  const mL = mat(`qqPresL${k}`, () => new THREE.MeshBasicMaterial({ map: texMacia(), color: CQ.lilasL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.08 })) as THREE.MeshBasicMaterial;
  m.opacity = 0.24 * op * c01(forma * 1.3); mL.opacity = 0.03 * op * c01(forma * 1.3);
  const dn = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / dn, dz = dir[1] / dn;
  const pos = (i: number, o: THREE.Object3D, esc: number) => {
    const q = PUFFS[i], w = (2 * PI * fase) / q.per + q.ph, fy = c01((forma - 0.6 * (q.y / 1.8)) / 0.4 + 0.25);
    const yy = q.y * mix(0.35, 1, fy), sw = 0.045 * Math.sin(w), lean = inclina * Math.pow(yy / 1.75, 2) * 1.3;
    o.position.set(p[0] + s * (q.x * (1 + 0.25 * grossa) + sw + dx * lean), p[1] + s * (yy + 0.03 * Math.cos(w * 0.8)), p[2] + s * (q.z * (1 + 0.25 * grossa) + 0.03 * Math.cos(w) + dz * lean));
    o.quaternion.copy(qCam); o.scale.setScalar(s * esc * q.s * (1 + 0.3 * grossa) * (0.85 + 0.15 * Math.sin(w * 1.3)) * mix(0.4, 1, fy));
  };
  const g = G("qqPuff", () => new THREE.PlaneGeometry(2, 2));
  return (<group>
    <Inst g={g} m={m} n={PUFFS.length} f={(i, o) => pos(i, o, 1)} ordem={8} />
    <Inst g={g} m={mL} n={PUFFS.length} f={(i, o) => pos(i, o, 1.5)} ordem={9} />
  </group>);
};

// =====================================================================================================================
// O PALITO 2D: pontos dos membros (px) para pôr as travas por cima (mesma conta do PalitoG, âncora "cabeca").
// =====================================================================================================================
const RAD = PI / 180;
export type Membros = { ombro: P2; quadril: P2; bE: [P2, P2]; bD: [P2, P2]; pE: [P2, P2]; pD: [P2, P2]; peito: P2 };
/** juntas (cotovelo/joelho e ponta) de cada membro em px, para o Palito desenhado com âncora na cabeça em (x, y), giro `rot` */
export const membrosPalito = (x: number, y: number, D: number, rot: number, pose: PosePalito = POSE.deitado, t = 0, respira = true): Membros => {
  const resp = respira ? 0.02 * Math.sin((2 * PI * t) / 1.6) : 0, TR = PROP.tronco * (1 + resp);
  const up = (g: number): P2 => [Math.sin(g * RAD), -Math.cos(g * RAD)], dir = (g: number): P2 => [Math.sin(g * RAD), Math.cos(g * RAD)];
  const uT = up(pose.tr), N: P2 = [TR * uT[0], TR * uT[1]], uC = up(pose.tr + pose.cab), CB: P2 = [N[0] + 0.5 * uC[0], N[1] + 0.5 * uC[1]];
  const OM: P2 = [N[0] - PROP.ombro * uT[0], N[1] - PROP.ombro * uT[1]];
  const mem = (o: P2, a: [number, number], l1: number, l2: number): [P2, P2] => { const d1 = dir(a[0]), d2 = dir(a[1]), j: P2 = [o[0] + l1 * d1[0], o[1] + l1 * d1[1]]; return [j, [j[0] + l2 * d2[0], j[1] + l2 * d2[1]]]; };
  const cr = Math.cos(rot * RAD), sr = Math.sin(rot * RAD), T = (p: P2): P2 => { const u = p[0] - CB[0], v = p[1] - CB[1]; return [x + D * (u * cr - v * sr), y + D * (u * sr + v * cr)]; };
  const bE = mem(OM, pose.bE, PROP.b1, PROP.b2), bD = mem(OM, pose.bD, PROP.b1, PROP.b2), pE = mem([0, 0], pose.pE, PROP.p1, PROP.p2), pD = mem([0, 0], pose.pD, PROP.p1, PROP.p2);
  return { ombro: T(OM), quadril: T([0, 0]), bE: [T(bE[0]), T(bE[1])], bD: [T(bD[0]), T(bD[1])], pE: [T(pE[0]), T(pE[1])], pD: [T(pD[0]), T(pD[1])], peito: T([(OM[0] + N[0]) / 2, OM[1] + 0.25 * (0 - OM[1])]) };
};
/** pontos (px) e direção (graus na tela) do meio de cada segmento dos membros: onde vão as 8 travas */
export const pontosTravas = (m: Membros) => {
  const seg = (a: P2, b: P2, u = 0.5) => ({ c: [mix(a[0], b[0], u), mix(a[1], b[1], u)] as P2, ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI });
  return [seg(m.ombro, m.bE[0], 0.55), seg(m.bE[0], m.bE[1], 0.5), seg(m.ombro, m.bD[0], 0.55), seg(m.bD[0], m.bD[1], 0.5), seg(m.quadril, m.pE[0], 0.55), seg(m.pE[0], m.pE[1], 0.5), seg(m.quadril, m.pD[0], 0.55), seg(m.pD[0], m.pD[1], 0.5)];
};
/** uma trava de luz coral (anel fino) em volta de um membro 2D, na camada ortográfica (px; use dentro de Overlay3D) */
export const TravaPx: React.FC<{ c: P2; ang: number; r: number; luz: number; i: number; op?: number }> = ({ c, ang, r, luz, i, op = 1 }) => {
  if (op <= 0.003 || r <= 0.5) return null;
  const m = luzQ(`trava${i}`, CQ.coral, 0.6 + 1.6 * luz, 0.95 * op);
  m.color.set(mixCor(CQ.coral, CQ.coralL, 0.5 * luz));
  return (<group position={[c[0] - 540, 960 - c[1], 120]} rotation={[0, 0, (-ang * PI) / 180]}>
    <group rotation={[0, 1.18, 0]}><mesh geometry={G("qqAnel", () => new THREE.TorusGeometry(1, 0.15, 14, 64))} material={m} scale={r} /></group>
    <Halo3D p={[0, 0, 40]} r={r * (2.1 + 0.6 * luz)} cor={CQ.coral} a={op * (0.18 + 0.32 * luz)} k={`trava${i}`} />
  </group>);
};

// =====================================================================================================================
// CORPO DE VIDRO EM PÉ (S02, S04). Metros; pés em y = 0, cabeça em y ≈ 1,62, frente para +z. Silhueta cinza-azulada
// translúcida; cérebro de vidro (menta quando aceso); coluna de vértebras; músculos (cápsulas) nos braços e pernas.
// =====================================================================================================================
export const CP = {
  cab: [0, 1.62, 0] as Vec3, rCab: 0.15,
  ombroE: [-0.21, 1.4, 0] as Vec3, ombroD: [0.21, 1.4, 0] as Vec3, cotE: [-0.27, 1.12, 0.02] as Vec3, cotD: [0.27, 1.12, 0.02] as Vec3, maoE: [-0.31, 0.86, 0.05] as Vec3, maoD: [0.31, 0.86, 0.05] as Vec3,
  quadE: [-0.1, 0.92, 0] as Vec3, quadD: [0.1, 0.92, 0] as Vec3, joeE: [-0.12, 0.5, 0.02] as Vec3, joeD: [0.12, 0.5, 0.02] as Vec3, peE: [-0.13, 0.07, 0.03] as Vec3, peD: [0.13, 0.07, 0.03] as Vec3,
  peito: [0, 1.2, 0.16] as Vec3,
} as const;
const mm = (a: Vec3, b: Vec3, u = 0.5): Vec3 => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
/** as linhas de luz: cérebro → coluna; da coluna para cada braço e perna */
export const LINHAS = {
  coluna: curva([[0, 1.6, 0], [0, 1.5, -0.03], [0, 1.38, -0.05], [0, 1.15, -0.05], [0, 0.97, -0.03]], 0.4),
  bE: curva([[0, 1.37, -0.04], CP.ombroE, CP.cotE, CP.maoE], 0.3), bD: curva([[0, 1.37, -0.04], CP.ombroD, CP.cotD, CP.maoD], 0.3),
  pE: curva([[0, 0.97, -0.03], CP.quadE, CP.joeE, CP.peE], 0.3), pD: curva([[0, 0.97, -0.03], CP.quadD, CP.joeD, CP.peD], 0.3),
};
const TUBO = (k: keyof typeof LINHAS) => G(`qqLinha${k}`, () => new THREE.TubeGeometry(LINHAS[k], 64, 0.011, 8, false));
/** onde ficam os 4 cadeados (braço E, braço D, perna E, perna D): no meio do braço / da coxa, um pouco à frente */
export const CADEADOS: Vec3[] = [[mm(CP.ombroE, CP.cotE, 0.6)[0] - 0.02, mm(CP.ombroE, CP.cotE, 0.6)[1], 0.1], [mm(CP.ombroD, CP.cotD, 0.6)[0] + 0.02, mm(CP.ombroD, CP.cotD, 0.6)[1], 0.1], [mm(CP.quadE, CP.joeE, 0.55)[0] - 0.02, mm(CP.quadE, CP.joeE, 0.55)[1], 0.12], [mm(CP.quadD, CP.joeD, 0.55)[0] + 0.02, mm(CP.quadD, CP.joeD, 0.55)[1], 0.12]];
export type CorpoPeP = {
  t: number; k: string;
  /** cérebro: aceso 0–1 (cinza → menta), pulso 0–1 */ cerebro: number; pulso?: number;
  /** linhas de luz: progresso (0–1) e opacidade de cada uma; `somem` = as linhas da S02 que morrem no meio do caminho */ coluna?: number; bracos?: number; pernas?: number; linhasOp?: number; somem?: number;
  /** músculos: 0 = acesos (cinza claro) … 1 = escurecidos; cadeados: fechamento 0–1 de cada um (−1 = sem cadeado) */ escurece?: number; cad?: number[]; cadLuz?: number[];
  /** a alavanca: 0 = para cima (liga) … 1 = para baixo (desliga); luzinha coral 0–1; `alavancaS` = presença (escala) */ alavanca?: number; led?: number; alavancaS?: number;
  /** luz suave de respiração no corpo apagado 0–1 */ respira?: number; op?: number;
};
export const CorpoPe: React.FC<CorpoPeP> = ({ t, k, cerebro, pulso = 0, coluna = 0, bracos = 0, pernas = 0, linhasOp = 1, somem = 0, escurece = 0, cad = [-1, -1, -1, -1], cadLuz = [0, 0, 0, 0], alavanca = 0, led = 0, alavancaS = 0, respira = 0, op = 1 }) => {
  if (op <= 0.003) return null;
  const resp = 1 + 0.012 * Math.sin((2 * PI * t) / 2);
  const mC = vidroQ(`corpo${k}`, mixCor(CQ.cinza, CQ.cinzaL, 0.25 * respira), 0.26 * op, 0.1 + 0.25 * respira);
  const mCab = vidroQ(`cab${k}`, CQ.vidroL, 0.2 * op, 0.12);
  const mMus = acende(matE(`qqMus${k}`, CQ.cinza, { roughness: 0.38, clearcoat: 0.8, transparent: true }), 0.08 + 0.3 * (1 - escurece) + 0.25 * respira, mixCor(CQ.cinzaL, CQ.cinzaE, escurece), mixCor(CQ.cinzaL, "#2C3346", escurece), 0.85 * op);
  const mV = std("#9AA8C4", 0.35);
  const mL = luzQ(`linha${k}`, CQ.menta, 1.4, linhasOp * op);
  const corCer = mixCor(CQ.cinza, CQ.menta, cerebro);
  return (<group>
    {/* casca do corpo: tronco, pescoço, braços e pernas */}
    <group scale={[resp, 1, resp]}>
      <Seg a={[0, 1.42, 0]} b={[0, 0.98, 0]} r={0.17} m={mC} ordem={3} />
      <Seg a={[0, 1.52, 0]} b={[0, 1.4, 0]} r={0.06} m={mC} ordem={3} />
      <Seg a={CP.ombroE} b={CP.cotE} r={0.055} m={mC} ordem={3} /><Seg a={CP.cotE} b={CP.maoE} r={0.048} m={mC} ordem={3} />
      <Seg a={CP.ombroD} b={CP.cotD} r={0.055} m={mC} ordem={3} /><Seg a={CP.cotD} b={CP.maoD} r={0.048} m={mC} ordem={3} />
      <Seg a={CP.quadE} b={CP.joeE} r={0.075} m={mC} ordem={3} /><Seg a={CP.joeE} b={CP.peE} r={0.062} m={mC} ordem={3} />
      <Seg a={CP.quadD} b={CP.joeD} r={0.075} m={mC} ordem={3} /><Seg a={CP.joeD} b={CP.peD} r={0.062} m={mC} ordem={3} />
    </group>
    {/* músculos */}
    {([[CP.ombroE, CP.cotE, 0.034], [CP.cotE, CP.maoE, 0.028], [CP.ombroD, CP.cotD, 0.034], [CP.cotD, CP.maoD, 0.028], [CP.quadE, CP.joeE, 0.05], [CP.joeE, CP.peE, 0.04], [CP.quadD, CP.joeD, 0.05], [CP.joeD, CP.peD, 0.04]] as [Vec3, Vec3, number][]).map(([a, b, r], i) => <Seg key={i} a={mm(a, b, 0.12)} b={mm(a, b, 0.88)} r={r} m={mMus} ordem={1} />)}
    {/* coluna de vértebras */}
    {Array.from({ length: 14 }, (_, i) => { const y = mix(1.5, 0.98, i / 13); return <mesh key={i} geometry={caixa(0.05, 0.026, 0.04, 0.3, 2)} material={mV} position={[0, y, -0.06]} />; })}
    {/* cabeça de vidro e o cérebro */}
    <mesh geometry={bola(48)} material={mCab} position={CP.cab} scale={CP.rCab} renderOrder={4} />
    <CerebroVidro p={[0, 1.64, 0.01]} s={0.092} k={`qq${k}`} tronco={false} transmissivo={false} cor={corCer} corE={corCer} corL={mixCor(CQ.cinzaL, "#E9FFF3", cerebro)} corAt={mixCor("#5A6478", CQ.mentaF, cerebro)} pulso={pulso * cerebro} op={op} />
    {cerebro > 0.01 ? <Halo3D p={[0, 1.66, 0.12]} r={0.2 + 0.08 * pulso} cor={CQ.menta} a={op * cerebro * (0.35 + 0.35 * pulso)} k={`cer${k}`} /> : null}
    {/* linhas de luz menta */}
    {linhasOp > 0.003 ? <>
      <TuboAte g={TUBO("coluna")} ate={coluna} m={mL} seg={64} ordem={6} />
      {(["bE", "bD"] as const).map((q) => <TuboAte key={q} g={TUBO(q)} ate={bracos} m={mL} seg={64} ordem={6} />)}
      {(["pE", "pD"] as const).map((q) => <TuboAte key={q} g={TUBO(q)} ate={pernas} m={mL} seg={64} ordem={6} />)}
    </> : null}
    {/* a frente de luz das linhas que somem (S02): bolinha menta que desce e apaga */}
    {somem > 0.003 && somem < 0.999 ? <mesh geometry={bola(16)} material={luzQ(`frente${k}`, CQ.menta, 2, Math.sin(PI * somem) * op)} position={LINHAS.coluna.getPointAt(c01(somem * 0.75))} scale={0.022} /> : null}
    {/* cadeados */}
    {cad.map((c, i) => c < 0 ? null : <Cadeado key={i} p={CADEADOS[i]} s={0.075 * c01(c * 4)} fecha={c01((c - 0.25) / 0.75)} luz={cadLuz[i] ?? 0} k={`${k}${i}`} />)}
    {/* a alavanca no peito */}
    {alavancaS > 0.003 ? <Alavanca p={CP.peito} s={alavancaS} ang={mix(0.7, -0.7, alavanca)} led={led} k={k} /> : null}
  </group>);
};
/** alavanca de maquete liga/desliga (sem texto): placa, haste com bola, luzinha coral */
export const Alavanca: React.FC<{ p: Vec3; s: number; ang: number; led: number; k: string }> = ({ p, s, ang, led, k }) => (<group position={p} scale={s}>
  <mesh geometry={caixa(0.17, 0.22, 0.035, 0.25, 3)} material={fis("alavPlaca", { color: "#3A4766", roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1, metalness: 0.2 })} />
  <mesh geometry={caixa(0.05, 0.14, 0.03, 0.4, 2)} material={std("#1A2238", 0.5)} position={[0, 0, 0.02]} />
  <group position={[0, 0, 0.03]} rotation={[ang, 0, 0]}>
    <mesh geometry={cil(0.011, 0.011, 0.12, 12)} material={fis("alavHaste", { color: "#C9D6EE", roughness: 0.15, metalness: 0.6, clearcoat: 1 })} position={[0, 0.06, 0]} />
    <mesh geometry={bola(20)} material={fis("alavBola", { color: "#E4ECFA", roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.9 })} position={[0, 0.125, 0]} scale={0.026} />
  </group>
  <mesh geometry={bola(14)} material={luzQ(`led${k}`, CQ.coral, 0.25 + 2.4 * led)} position={[0.055, 0.08, 0.025]} scale={0.014} />
  <Halo3D p={[0.055, 0.08, 0.04]} r={0.05 + 0.04 * led} cor={CQ.coral} a={0.15 + 0.6 * led} k={`led${k}`} />
</group>);
/** cadeado de vidro coral: corpo e arco; `fecha` 0 = arco aberto (alto) … 1 = fechado */
export const Cadeado: React.FC<{ p: Vec3; s: number; fecha: number; luz?: number; k: string; rot?: Vec3 }> = ({ p, s, fecha, luz = 0, k, rot = [0, 0, 0] }) => s <= 0.001 ? null : (<group position={p} scale={s} rotation={rot}>
  <mesh geometry={caixa(1, 0.8, 0.42, 0.22, 3)} material={fis(`cadC${k}`, { color: CQ.coral, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.88, emissive: new THREE.Color(CQ.coral), emissiveIntensity: 0.25 })} position={[0, -0.25, 0]} />
  <mesh geometry={G("qqFechadura", () => new THREE.CircleGeometry(0.09, 20))} material={std(CQ.coralE, 0.4)} position={[0, -0.2, 0.215]} />
  <mesh geometry={caixa(0.06, 0.16, 0.01, 0.3, 2)} material={std(CQ.coralE, 0.4)} position={[0, -0.33, 0.215]} />
  <group position={[0, 0.15 + 0.32 * (1 - fecha), 0]} rotation={[0, 0.9 * (1 - fecha), 0]}>
    <mesh geometry={G("qqArco", () => new THREE.TorusGeometry(0.3, 0.07, 12, 32, PI))} material={fis("cadArco", { color: "#E4ECFA", roughness: 0.1, metalness: 0.5, clearcoat: 1 })} />
    <mesh geometry={cil(0.07, 0.07, 0.3, 12)} material={fis("cadArco", { color: "#E4ECFA" })} position={[-0.3, -0.15, 0]} />
    <mesh geometry={cil(0.07, 0.07, 0.3 * (1 - 0.6 * (1 - fecha)), 12)} material={fis("cadArco", { color: "#E4ECFA" })} position={[0.3, -0.15, 0]} />
  </group>
  {luz > 0.003 ? <Halo3D p={[0, -0.2, 0.3]} r={1.3} cor={CQ.coral} a={0.5 * luz} k={`cad${k}`} /> : null}
</group>);

// =====================================================================================================================
// BALÃO DE SONHO de vidro (bolha + 3 bolinhas até a cabeça) com nuvens amareladas dentro. `cresce` 0–1 (escala); as nuvens
// passam (`desliza` em m). A bolha de vidro é desenhada numa camada da frente (`so` = "vidro"), as nuvens atrás ("nuvens").
// =====================================================================================================================
export const Balao: React.FC<{ c: Vec3; r: number; cabeca: Vec3; cresce: number; desliza: number; so: "vidro" | "nuvens"; k: string }> = ({ c, r, cabeca, cresce, desliza, so, k }) => {
  if (cresce <= 0.003) return null;
  const R = r * cresce;
  if (so === "nuvens") {
    const m = fis(`nuvem${k}`, { color: "#FFE7A0", roughness: 0.7, sheen: 1, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CQ.mant), emissiveIntensity: 0.35 });
    return (<group position={c} scale={R}>
      <mesh geometry={bola(40)} material={fis(`balFundo${k}`, { color: "#2A3566", roughness: 0.9, side: THREE.BackSide, emissive: new THREE.Color("#3A4A88"), emissiveIntensity: 0.35 })} scale={0.97} />
      <Inst g={bola(18)} m={m} n={14} f={(i, o) => { const x0 = (((hash(i, 81) * 2.4 + desliza / R) % 2.4) + 2.4) % 2.4 - 1.2, y = -0.38 + 0.18 * hash(i, 82), z = 0.25 * (hash(i, 83) - 0.5); const lim = Math.sqrt(Math.max(0, 0.85 - y * y - z * z)); o.position.set(x0, y, z); o.scale.setScalar(0.17 * (0.7 + 0.5 * hash(i, 84)) * c01((lim - Math.abs(x0)) / 0.25)); }} />
      <Halo3D p={[0, 0, 0.3]} r={1.1} cor={CQ.mant} a={0.18} k={`bal${k}`} />
    </group>);
  }
  const mv = vidroQ(`balao${k}`, "#E4ECFA", 0.16, 0.15);
  const bol = [0.25, 0.5, 0.75].map((u) => [mix(cabeca[0], c[0], u * 0.9), mix(cabeca[1], c[1] - r, u * 0.95), mix(cabeca[2], c[2], u)] as Vec3);
  return (<group>
    <mesh geometry={bola(56)} material={mv} position={c} scale={R} renderOrder={10} />
    <mesh geometry={G("qqBrilhoB", () => new THREE.TorusGeometry(1, 0.012, 8, 64, PI * 0.5))} material={luzQ(`balBr${k}`, "#FFFFFF", 0.8, 0.55)} position={c} rotation={[0, 0, PI * 0.55]} scale={R * 0.92} />
    {bol.map((p, i) => <mesh key={i} geometry={bola(24)} material={mv} position={p} scale={r * (0.08 + 0.06 * i) * c01(cresce * 3 - i * 0.4)} renderOrder={10} />)}
  </group>);
};

// =====================================================================================================================
// LINHA DO TEMPO (S06): duas trilhas de vidro ao longo de x, em y = 0,55 (OLHOS) e y = 0 (MÚSCULOS); o OLHO de vidro em
// x = xOlho, os cadeados na trilha de baixo; o VÃO coral entre xOlho e xSolta. Unidade: m.
// =====================================================================================================================
export const TRILHAS = { L: 6, yCima: 0.55, yBaixo: 0, xOlho: -0.6, xSolta: 1.6, cads: [-1.4, -0.6, 0.2, 1.0] } as const;
export const Trilhas: React.FC<{ olho: number; vao: number; cadLuz: number; abreFim?: number; desliza?: number; k: string; t: number }> = ({ olho, vao, cadLuz, abreFim = 0, desliza = 0, k, t }) => {
  const T = TRILHAS, mT = vidroQ(`trilha${k}`, CQ.vidroL, 0.32, 0.12);
  const marca = luzQ(`marcaT${k}`, CQ.vidroL, 0.3, 0.55);
  return (<group position={[desliza, 0, 0]}>
    {[T.yCima, T.yBaixo].map((y, i) => <group key={i}>
      <mesh geometry={caixa(T.L, 0.07, 0.16, 0.35, 3)} material={mT} position={[0, y, 0]} renderOrder={3} />
      <mesh geometry={caixa(T.L, 0.008, 0.02, 0.4, 2)} material={marca} position={[0, y + 0.04, 0.05]} />
      {Array.from({ length: 13 }, (_, j) => <mesh key={j} geometry={caixa(0.012, 0.05, 0.012, 0.4, 2)} material={marca} position={[-T.L / 2 + 0.3 + j * 0.45, y + 0.06, 0.05]} />)}
    </group>)}
    {/* o olho (interruptor): pálpebra de vidro e íris que acende em menta */}
    <group position={[T.xOlho, T.yCima + 0.2, 0.02]}>
      <mesh geometry={bola(40)} material={fis(`olhoB${k}`, { color: "#EEF3FB", roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.92 })} scale={[0.17, 0.11, 0.08]} />
      <mesh geometry={G("qqIris", () => new THREE.CircleGeometry(1, 40))} material={luzQ(`iris${k}`, mixCor("#5A6478", CQ.menta, olho), 0.1 + 1.8 * olho)} position={[0, 0, 0.081]} scale={0.055 + 0.012 * olho} />
      <mesh geometry={G("qqPupila", () => new THREE.CircleGeometry(1, 30))} material={std("#0B1024", 0.4)} position={[0, 0, 0.083]} scale={0.024} />
      {/* pálpebra: cúpula que sobe quando o olho abre */}
      <mesh geometry={G("qqPalp", () => new THREE.SphereGeometry(1, 32, 16, 0, PI * 2, 0, PI / 2))} material={fis(`palp${k}`, { color: "#9AA8C4", roughness: 0.3, clearcoat: 1 })} position={[0, 0.0, 0]} rotation={[PI / 2 - 0.15 + (PI / 2 + 0.3) * (1 - olho), 0, 0]} scale={[0.18, 0.12, 0.09]} />
      <Halo3D p={[0, 0, 0.15]} r={0.42 * (0.5 + 0.5 * olho)} cor={CQ.menta} a={0.55 * olho} k={`olho${k}`} />
      <mesh geometry={cil(0.012, 0.012, 0.18, 10)} material={marca} position={[0, -0.14, -0.02]} />
    </group>
    {/* cadeados fechados na trilha de baixo; o último abre no fim (só mais adiante, em xSolta) */}
    {T.cads.map((x, i) => <Cadeado key={i} p={[x, T.yBaixo + 0.17, 0.03]} s={0.13} fecha={1} luz={cadLuz * (0.7 + 0.3 * Math.sin(2 * PI * t * 1.5 + i))} k={`tl${k}${i}`} />)}
    <Cadeado p={[T.xSolta, T.yBaixo + 0.17, 0.03]} s={0.13} fecha={1 - abreFim} luz={0} k={`tlS${k}`} />
    <mesh geometry={cil(0.012, 0.012, 0.62, 10)} material={luzQ(`soltaM${k}`, CQ.menta, 0.6, 0.6)} position={[T.xSolta, 0.3, -0.02]} />
    {/* o vão coral entre o olho aceso e o ponto em que os músculos soltam */}
    {vao > 0.003 ? <group>
      <mesh geometry={G("qqVao", () => new THREE.PlaneGeometry(1, 1))} material={luzQ(`vao${k}`, CQ.coral, 0.9, 0.32 * vao)} position={[(T.xOlho + T.xSolta) / 2, (T.yCima + T.yBaixo) / 2, -0.02]} scale={[(T.xSolta - T.xOlho) * c01(vao * 1.4), 0.5, 1]} />
      {[T.xOlho, T.xSolta].map((x, i) => <mesh key={i} geometry={caixa(0.02, 0.62, 0.02, 0.4, 2)} material={luzQ(`vaoB${k}`, CQ.coral, 1.6, vao)} position={[x, 0.27, 0.0]} />)}
      <Halo3D p={[(T.xOlho + T.xSolta) / 2, 0.27, 0.1]} r={1.3} cor={CQ.coral} a={0.22 * vao} k={`vaoH${k}`} />
    </group> : null}
  </group>);
};

// =====================================================================================================================
// GRADE 10×10 de bonequinhos de vidro em pé (S08): cabeça + corpo instanciados (semente fixa); `acesos` = índices dos 8
// acesos e `luz(i)` 0–1 de cada; `entra` 0–1 (sobem do piso em onda). Passo 0,36 m; centro na origem.
// =====================================================================================================================
export const ACESOS = (() => { const r: number[] = []; let i = 0; while (r.length < 8) { const q = Math.floor(hash(i++, 91) * 100); const x = q % 10, y = Math.floor(q / 10); if (!r.includes(q) && r.every((o) => Math.abs((o % 10) - x) + Math.abs(Math.floor(o / 10) - y) > 2)) r.push(q); } return r; })();
export const posGrade = (i: number, passo = 0.36): Vec3 => [((i % 10) - 4.5) * passo, 0, (Math.floor(i / 10) - 4.5) * passo];
export const Grade: React.FC<{ entra: number; luz: (i: number) => number; k: string; t: number }> = ({ entra, luz, k, t }) => {
  const mV = fis(`grade${k}`, { color: CQ.vidro, transparent: true, opacity: 0.42, roughness: 0.08, clearcoat: 1, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CQ.vidro), emissiveIntensity: 0.12, depthWrite: true });
  const nao = Array.from({ length: 100 }, (_, i) => i).filter((i) => !ACESOS.includes(i));
  const subida = (i: number) => { const p = posGrade(i), d = Math.hypot(p[0], p[2]); return c01((entra * 2.4 - d / 2.4) * 1.2); };
  return (<group>
    <Inst g={bola(18)} m={mV} n={nao.length} f={(j, o) => { const i = nao[j], p = posGrade(i), s = subida(i); o.position.set(p[0], 0.36 * s + 0.0 * (1 - s), p[2]); o.scale.setScalar(0.055 * s); }} />
    <Inst g={capsula(1, 1.6)} m={mV} n={nao.length} f={(j, o) => { const i = nao[j], p = posGrade(i), s = subida(i); o.position.set(p[0], 0.16 * s, p[2]); o.scale.set(0.055 * s, 0.075 * s, 0.045 * s); }} />
    {ACESOS.map((i) => { const p = posGrade(i), s = subida(i), l = luz(i); const m = acende(matE(`qqAceso${k}${i}`, CQ.vidro, { transparent: true, roughness: 0.1, clearcoat: 1, opacity: 0.6 }), 0.12 + 1.5 * l, mixCor(CQ.vidro, CQ.mant, l), mixCor(CQ.vidro, CQ.mant, l), mix(0.42, 0.95, l));
      return (<group key={i} position={[p[0], 0, p[2]]} scale={s}>
        <mesh geometry={bola(20)} material={m} position={[0, 0.36, 0]} scale={0.055} />
        <mesh geometry={capsula(1, 1.6)} material={m} position={[0, 0.16, 0]} scale={[0.055, 0.075, 0.045]} />
        <Halo3D p={[0, 0.26, 0.05]} r={0.22} cor={CQ.mant} a={0.55 * l} k={`aceso${k}${i}`} />
      </group>); })}
  </group>);
};
/** escudo menta suave (forma de brasão extrudada, vidro), `pulso` 0–1 */
const ESCUDO: P2[] = suave([[0, 0.62], [0.32, 0.56], [0.48, 0.46], [0.46, 0.1], [0.32, -0.28], [0, -0.55], [-0.32, -0.28], [-0.46, 0.1], [-0.48, 0.46], [-0.32, 0.56]], 80);
export const Escudo: React.FC<{ p: Vec3; s: number; pulso: number; rot?: Vec3; k: string }> = ({ p, s, pulso, rot = [0, 0, 0], k }) => s <= 0.001 ? null : (<group position={p} scale={s * (1 + 0.04 * pulso)} rotation={rot}>
  <mesh geometry={G("qqEscudo", () => extrude(ESCUDO, 0.08, 0.02, [], 0.04, 4))} material={acende(matE(`escudo${k}`, CQ.menta, { transparent: true, opacity: 0.5, roughness: 0.08, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }), 0.35 + 0.9 * pulso, CQ.menta, CQ.menta, 0.38 + 0.2 * pulso)} renderOrder={12} />
  <mesh geometry={G("qqEscudoB", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ESCUDO.map(([x, y]) => new THREE.Vector3(x, y, 0.05)), true), 160, 0.016, 8, true))} material={luzQ(`escudoB${k}`, CQ.menta, 1.2 + 1.2 * pulso, 0.9)} renderOrder={13} />
  <Halo3D p={[0, 0.05, 0.12]} r={1.1} cor={CQ.menta} a={0.18 + 0.3 * pulso} k={`escudo${k}`} />
</group>);

// =====================================================================================================================
// LUA de vidro (crescente) e o TRAÇO menta entre dois pontos (S09); SETA de ar menta (camada em px ou mundo)
// =====================================================================================================================
const CRESC: P2[] = (() => { const o: P2[] = []; for (let i = 0; i <= 30; i++) { const a = mix(-PI / 2 - 1.1, PI / 2 + 1.1, i / 30); o.push([Math.cos(a) * -1, Math.sin(a)]); } for (let i = 30; i >= 0; i--) { const a = mix(-PI / 2 - 0.75, PI / 2 + 0.75, i / 30); o.push([Math.cos(a) * -0.62 + 0.33, Math.sin(a) * 0.82]); } return o; })();
export const Lua: React.FC<{ p: Vec3; s: number; k: string }> = ({ p, s, k }) => s <= 0.001 ? null : (<group position={p} scale={s}>
  <mesh geometry={G("qqLua", () => extrude(CRESC, 0.3, 0.06, [], 0.15, 3))} material={luzQ(`lua${k}`, CQ.ceuL, 0.7)} />
  <Halo3D p={[0, 0, 0.3]} r={1.8} cor={CQ.ceu} a={0.25} k={`lua${k}`} />
</group>);
export const Traco: React.FC<{ a: Vec3; b: Vec3; ate: number; k: string; arco?: number }> = ({ a, b, ate, k, arco = 0.12 }) => {
  if (ate <= 0.003) return null;
  const g = G(`qqTraco${k}`, () => new THREE.TubeGeometry(curva([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) + arco, mix(a[2], b[2], 0.5)], b], 0.5), 64, 0.012, 8, false));
  return <TuboAte g={g} ate={ate} m={luzQ(`traco${k}`, CQ.menta, 1.5)} seg={64} ordem={7} />;
};
/** seta de ar (cilindro + cone) ao longo de `dir` (unitário), comprimento L, raio r; `op` */
export const SetaAr: React.FC<{ p: Vec3; dir: Vec3; L: number; r: number; op: number; k: string }> = ({ p, dir, L, r, op, k }) => {
  if (op <= 0.003 || L <= 0.001) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize());
  const m = luzQ(`seta${k}`, CQ.menta, 0.9, op);
  return (<group position={p} quaternion={q}>
    <mesh geometry={cil(1, 1, 1, 12)} material={m} position={[0, L * 0.35, 0]} scale={[r, L * 0.7, r]} />
    <mesh geometry={G("qqCone", () => new THREE.ConeGeometry(1, 1, 16))} material={m} position={[0, L * 0.82, 0]} scale={[r * 2.6, L * 0.36, r * 2.6]} />
  </group>);
};

// =====================================================================================================================
// CONSULTÓRIO (S10): mesa de maquete azul-noite, estetoscópio de vidro, prancheta de vidro (sem texto) com visto menta
// =====================================================================================================================
export const Mesa: React.FC<{ p?: Vec3 }> = ({ p = [0, 0, 0] }) => (<group position={p}>
  <mesh geometry={caixa(1.6, 0.06, 0.85, 0.2, 3)} material={fis("mesaTampo", { color: "#2B3B66", roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 })} position={[0, 0.74, 0]} castShadow receiveShadow />
  {[[-0.72, -0.36], [0.72, -0.36], [-0.72, 0.36], [0.72, 0.36]].map(([x, z], i) => <mesh key={i} geometry={cil(0.025, 0.02, 0.72, 12)} material={std("#1A2440", 0.5)} position={[x, 0.36, z]} castShadow />)}
  <mesh geometry={caixa(1.44, 0.16, 0.04, 0.2, 2)} material={std("#22305A", 0.6)} position={[0, 0.62, -0.38]} />
</group>);
const CURVA_ESTETO = curva([[-0.02, 0.0, 0.0], [0.08, 0.0, 0.1], [0.2, 0.0, 0.12], [0.3, 0.0, 0.02], [0.32, 0.0, -0.12], [0.22, 0.0, -0.2], [0.05, 0.0, -0.18]], 0.5);
export const Estetoscopio: React.FC<{ p: Vec3; s?: number; rotY?: number; k: string }> = ({ p, s = 1, rotY = 0, k }) => {
  const mt = fis(`esteT${k}`, { color: "#B9C7E6", transparent: true, opacity: 0.75, roughness: 0.1, clearcoat: 1, emissive: new THREE.Color(CQ.vidro), emissiveIntensity: 0.15 });
  const mm2 = fis(`esteM${k}`, { color: "#DCE6F8", roughness: 0.15, metalness: 0.7, clearcoat: 1 });
  return (<group position={p} scale={s} rotation={[0, rotY, 0]}>
    <mesh geometry={G("qqEsteTubo", () => new THREE.TubeGeometry(CURVA_ESTETO, 80, 0.012, 10, false))} material={mt} />
    <mesh geometry={cil(0.045, 0.045, 0.025, 32)} material={mm2} position={[-0.04, 0.012, 0]} />
    <mesh geometry={G("qqEsteDisco", () => new THREE.CircleGeometry(0.038, 32))} material={fis(`esteD${k}`, { color: "#E4ECFA", transparent: true, opacity: 0.7, roughness: 0.05, clearcoat: 1 })} position={[-0.04, 0.026, 0]} rotation={[-PI / 2, 0, 0]} />
    {[-1, 1].map((l) => <group key={l}>
      <mesh geometry={G(`qqEsteH${l}`, () => new THREE.TubeGeometry(curva([[0.05, 0.0, -0.18], [-0.05, 0.0, -0.2 + 0.05 * l], [-0.14, 0.01, -0.2 + 0.1 * l]], 0.5), 30, 0.008, 8, false))} material={mm2} />
      <mesh geometry={bola(12)} material={std("#2A3346", 0.4)} position={[-0.14, 0.01, -0.2 + 0.1 * l]} scale={0.014} />
    </group>)}
  </group>);
};
const CURVA_VISTO = curva([[-0.13, 0.0, 0], [-0.05, -0.09, 0], [0.16, 0.14, 0]], 0.1);
export const Prancheta: React.FC<{ p: Vec3; rot?: Vec3; luz: number; visto: number; k: string }> = ({ p, rot = [-PI / 2 + 0.12, 0, 0], luz, visto, k }) => (<group position={p} rotation={rot}>
  <mesh geometry={caixa(0.36, 0.48, 0.012, 0.15, 2)} material={acende(matE(`pranc${k}`, CQ.vidroL, { transparent: true, opacity: 0.5, roughness: 0.05, clearcoat: 1, depthWrite: false }), 0.1 + 0.55 * luz, CQ.vidroL, CQ.vidroL, 0.4 + 0.25 * luz)} renderOrder={5} />
  {[0.12, 0.05, -0.02].map((y, i) => <mesh key={i} geometry={caixa(0.22 - 0.05 * i, 0.012, 0.004, 0.4, 2)} material={luzQ(`prLin${k}`, "#9AA8C4", 0.2, 0.55)} position={[-0.03, y, 0.009]} />)}
  <mesh geometry={caixa(0.14, 0.05, 0.03, 0.35, 2)} material={fis("prClip", { color: "#DCE6F8", roughness: 0.15, metalness: 0.7, clearcoat: 1 })} position={[0, 0.235, 0.012]} />
  <group position={[0.02, -0.12, 0.012]}>
    <TuboAte g={G("qqVisto", () => new THREE.TubeGeometry(CURVA_VISTO, 40, 0.018, 10, false))} ate={visto} m={luzQ(`visto${k}`, CQ.menta, 1.3)} seg={40} ordem={7} />
    <Halo3D p={[0, 0, 0.04]} r={0.2} cor={CQ.menta} a={0.45 * c01(visto * 2)} k={`visto${k}`} />
  </group>
</group>);
