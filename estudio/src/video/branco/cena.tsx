// Cenários do Short "cabelo branco (arrancar)": a cena 3D azul-noite (luz fria + recorte quente), as luzinhas frias
// desfocadas em 3D (bokeh atrás de tudo) e o MUNDO DO PALITO (S01, S08–S10): piso azul-noite, a bancada (S09, S10 e o
// close do S01), o Palito recortado (SVG, billboard: a cabeça presa a um ponto 3D) e uma CAMADA 3D DA FRENTE (pinça,
// tesourinha, fio branco com o bulbo, linhas de impacto, check, borda do espelho, a frente da bancada), posicionada a
// partir da cabeça projetada (mundoTela).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, lente } from "../../kit/banho/base";
import { CBo, PisoNoite, c01, hash, mat, mix, pinta } from "../../kit/pele/bolha";
import { EXPR, POSE, PalitoG, type ExprPalito, type FormaMao, type PosePalito } from "../../kit/Palito";
import { Svg } from "./comum";

export const PI = Math.PI;

// ---------- bokeh 3D: luzinhas frias desfocadas, longe, atrás de tudo (períodos 70/98/105 quadros: dividem 1470) ----------
const texBok = () => pinta("oaBok", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,0.95)"); r.addColorStop(0.45, "rgba(255,255,255,0.55)"); r.addColorStop(0.7, "rgba(255,255,255,0.12)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const BOK = Array.from({ length: 34 }, (_, i) => ({ a: 2 * PI * hash(i, 1), y: -1.5 + 5 * hash(i, 2), R: 7 + 5 * hash(i, 3), r: 0.25 + 0.55 * hash(i, 4), op: 0.16 + 0.26 * hash(i, 5), cor: hash(i, 6) < 0.25 ? "#B9A6E8" : hash(i, 6) < 0.7 ? "#9ED6F7" : "#7C8FD6", per: [70, 98, 105][i % 3] }));
export const Bokeh: React.FC<{ c: Vec3; fase: number; esc?: number; op?: number }> = ({ c, fase, esc = 1, op = 1 }) => (<group position={c} scale={esc}>
  {BOK.map((b, i) => { const ph = (2 * PI * fase) / b.per + i, m = mat(`oaBokM${i}`, () => new THREE.SpriteMaterial({ map: texBok(), transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false })) as THREE.SpriteMaterial;
    m.color.set(b.cor); m.opacity = op * b.op * (0.85 + 0.15 * Math.sin(ph));
    return <sprite key={i} position={[b.R * Math.sin(b.a) + 0.12 * Math.sin(ph), b.y + 0.1 * Math.cos(ph * 0.7), b.R * Math.cos(b.a)]} scale={[2 * b.r, 2 * b.r, 1]} material={m} renderOrder={-5} />; })}
</group>);

/** cena 3D opaca azul-noite: luz-chave fria, contraluz quente (recorte), névoa azul longe */
export const CenaBo: React.FC<{ cam: Cam; alvo?: Vec3; area?: number; children: React.ReactNode; quente?: number; chave?: number; fundo?: string }> = ({ cam, alvo = [0, 0, 0], area = 2, children, quente = 0.75, chave = 0.9, fundo = CBo.noite }) => (
  <CenaB cam={cam} alvo={alvo} area={area} fundo={fundo} chave={chave} amb={0.95} rim={0.95 * quente} corChave="#E4ECFF" corRim="#FFD9B8" hemi={["#DCE6FF", "#141C36"]} corAmb="#C8D4F0">{children}</CenaB>
);
/** vinheta fria (CSS, gradiente largo) */
export const Vinheta: React.FC = () => (<AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(6,10,26,0.45) 100%)` }} />);

// =====================================================================================================================
// O MUNDO DO PALITO
// =====================================================================================================================
export const DW = 0.5;
export const CAB: Vec3 = [0, 1.0, 0];
const N0 = EXPR.neutro;
/** SUSTO E DOR (quadro 0): olhos arregalados com pupila pequena, boca em O, sobrancelhas levantadas, um olho apertando */
export const SUSTO: ExprPalito = { ...N0, palE: 0, palD: 0.18, abre: 1.18, pup: 0.36, sobE: 10, sobD: 4, syE: -0.06, syD: -0.05, bw: 0.13, ba: 0.95, bs: 0, boch: 0.35, tuf: 0.7 };
/** olhando o fio arrancado (para a direita e para cima), olhos arregalados */
export const OLHA: ExprPalito = { ...SUSTO, palD: 0.05, pup: 0.5, oxE: 0.75, oyE: -0.45, oxD: 0.75, oyD: -0.45, bw: 0.12, ba: 0.7, boch: 0 };
/** preocupado: testa franzida (pontas de fora das sobrancelhas caídas), boca em arco para baixo */
export const PREOCUPA: ExprPalito = { ...N0, palE: 0.12, palD: 0.12, pup: 0.6, oxE: 0.55, oyE: -0.3, oxD: 0.55, oyD: -0.3, sobE: 20, sobD: 20, syE: -0.035, syD: -0.035, bw: 0.17, ba: 0.12, bs: -0.65 };
/** de volta para o espelho (para a câmera), ainda preocupado */
export const ESPELHO: ExprPalito = { ...PREOCUPA, oxE: 0, oyE: 0, oxD: 0, oyD: 0, pup: 0.7 };
/** calmo / concentrado (a tesourinha se aproximando) */
export const CALMO: ExprPalito = { ...N0, palE: 0.25, palD: 0.25, pup: 0.85, oxE: 0.45, oyE: -0.45, oxD: 0.45, oyD: -0.45, sobE: -4, sobD: -4, bw: 0.15, ba: 0.05, bs: 0.15 };
/** sorriso aliviado */
export const ALIVIO: ExprPalito = { ...N0, palE: 0.4, palD: 0.4, pup: 0.85, sobE: 8, sobD: 8, syE: -0.03, syD: -0.03, bw: 0.28, ba: 0.35, bs: 0.95, bri: 0.6 };
/** achou o fio branco: uma sobrancelha levantada, olhando para cima e para a direita */
export const ACHA: ExprPalito = { ...N0, palE: 0.02, palD: 0.02, pup: 0.6, oxE: 0.6, oyE: -0.6, oxD: 0.6, oyD: -0.6, sobE: -12, sobD: 10, syE: -0.06, syD: -0.01, bw: 0.12, ba: 0.4, bs: 0 };
/** hesitando com a pinça no fio: dentes cerrados de leve, olho de canto */
export const HESITA: ExprPalito = { ...N0, palE: 0.2, palD: 0.35, pup: 0.55, oxE: 0.65, oyE: -0.5, oxD: 0.65, oyD: -0.5, sobE: 14, sobD: -10, syE: -0.04, syD: 0.0, bw: 0.2, ba: 0.25, bs: -0.3, den: 0.8 };

export const cabTela = (cam: Cam, cab: Vec3) => { const q = projetar(cam, cab); return { x: q.x, y: q.y, D: DW * q.ppu, prof: q.prof, ppu: q.ppu }; };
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
/** o close do quadro 0 (lente 50 mm): cabeça com D_CLOSE px (≥ 40% da altura), centro em (X_CLOSE, Y_CLOSE). O rosto
 *  fica um pouco à esquerda e abaixo de (540, 780) para a pinça e o fio branco (à direita da cabeça) caberem abaixo do
 *  texto-gancho (zona A até y 545) e dentro do quadro */
export const D_CLOSE = 780, X_CLOSE = 455, Y_CLOSE = 820;
export const CAM_CLOSE: Cam = camMirada(CAB, (960 * DW) / (Math.tan((lente(50) * PI) / 360) * D_CLOSE), (-4 * PI) / 180, (8 * PI) / 180, 50, X_CLOSE, Y_CLOSE);

/** ponto do mundo que cai no pixel (x, y) da câmera `cam` a `prof` m de profundidade (inverso de projetar) */
export const desprojetar = (cam: Cam, x: number, y: number, prof: number): Vec3 => {
  const F = new THREE.Vector3(...cam.alvo).sub(new THREE.Vector3(...cam.pos)).normalize(), R = new THREE.Vector3().crossVectors(F, new THREE.Vector3(0, 1, 0)).normalize(), U = new THREE.Vector3().crossVectors(R, F);
  const th = Math.tan(((cam.fov ?? 30) * PI) / 360), nx = (x / 1080) * 2 - 1, ny = 1 - (y / 1920) * 2;
  const v = F.clone().add(R.multiplyScalar(nx * th * (1080 / 1920))).add(U.multiplyScalar(ny * th)).multiplyScalar(prof).add(new THREE.Vector3(...cam.pos));
  return [v.x, v.y, v.z];
};

// ---------- a cabeça projetada e os pontos presos a ela ----------
export type Cabeca = { x: number; y: number; D: number; prof: number; ppu: number; ang: number; cam: Cam };
/** ponto (u, v) em D, relativo ao centro da cabeça, girado com a inclinação da cabeça (graus, horário) */
export const ptCab = (h: Cabeca, u: number, v: number): [number, number] => { const a = (h.ang * PI) / 180, c = Math.cos(a), s = Math.sin(a); return [h.x + h.D * (u * c - v * s), h.y + h.D * (u * s + v * c)]; };
export const mundoTela = (h: Cabeca, sx: number, sy: number, dz = 0): Vec3 => desprojetar(h.cam, sx, sy, h.prof - dz);
export type Pal = {
  cab: Vec3; expr: ExprPalito; pose?: PosePalito; escala?: number; molhado?: number;
  alvoE?: [number, number]; alvoD?: [number, number]; cotE?: number; cotD?: number; atras?: "" | "E" | "D" | "ED"; punho?: "" | "E" | "D" | "ED"; forma?: { E?: FormaMao; D?: FormaMao };
  pisca?: number; op?: number; sombra?: number; semente?: number; pele?: number; respira?: boolean;
};
export const cabecaDe = (cam: Cam, pal: Pal): Cabeca => { const c = cabTela(cam, pal.cab), pose = pal.pose ?? POSE.emPe; return { x: c.x, y: c.y, D: c.D * (pal.escala ?? 1), prof: c.prof, ppu: c.ppu, ang: pose.tr + pose.cab, cam }; };
/** a caixa (px) do Palito inteiro em pé a partir da cabeça (o corpo vai até 2,0 D abaixo do centro) */
export const caixaPal = (h: Cabeca) => ({ x0: h.x - 0.85 * h.D, x1: h.x + 0.85 * h.D, y0: h.y - 0.75 * h.D, y1: h.y + 2.0 * h.D + 0.05 * h.D });

/** o mundo do Palito: fundo 3D (piso, bokeh) → Palito 2D → camada 3D da frente → topo 2D */
export const CenaPalito: React.FC<{ cam: Cam; t: number; fase: number; pal: Pal; fundo?: React.ReactNode; frente?: (h: Cabeca) => React.ReactNode; topo?: (h: Cabeca) => React.ReactNode; meio?: (h: Cabeca) => React.ReactNode; piso?: boolean; alvo?: Vec3; palFn?: (h: Cabeca) => Pal }> = ({ cam, t, fase, pal: pal0, fundo, frente, topo, meio, piso = true, alvo = [0, 0.6, 0], palFn }) => {
  const h = cabecaDe(cam, pal0), pal = palFn ? palFn(h) : pal0, D = h.D, pose = pal.pose ?? POSE.emPe;
  const q0 = projetar(cam, [pal.cab[0], pal.cab[1] - 1.0, pal.cab[2]]);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={alvo} area={2.2} quente={0}>
      <Bokeh c={[0, 0, 0]} fase={fase} />
      {piso ? <PisoNoite y={0} r={6} /> : null}
      {fundo}
    </CenaBo>
    <Svg>
      <g opacity={pal.op ?? 1}>
        {(pal.sombra ?? 0.3) > 0 && q0.prof > 0.05 ? <ellipse cx={q0.x} cy={q0.y} rx={0.62 * D * (q0.ppu / h.ppu)} ry={0.09 * D * (q0.ppu / h.ppu)} fill="#000000" opacity={pal.sombra ?? 0.3} /> : null}
        <PalitoG x={h.x} y={h.y} D={D} ancora="cabeca" expr={pal.expr} pose={pose} t={t} piscaAuto semente={pal.semente ?? 0.41} pisca={pal.pisca ?? 0} alvoD={pal.alvoD} alvoE={pal.alvoE} cotD={pal.cotD ?? 1} cotE={pal.cotE ?? 1} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} punho={pal.punho ?? ""} forma={pal.forma} punhoPx={Math.max(46, 0.15 * D)} tufoMolhado={pal.molhado ?? 0} tufoPorCima={(pal.molhado ?? 0) > 0.01} pele={pal.pele ?? 0} respira={pal.respira ?? true} bracoAtras={pal.atras ?? ""} />
        <path d={`M ${h.x + 0.5 * D * Math.cos(2.5)} ${h.y + 0.5 * D * Math.sin(2.5)} A ${0.5 * D} ${0.5 * D} 0 0 1 ${h.x + 0.5 * D * Math.cos(4.0)} ${h.y + 0.5 * D * Math.sin(4.0)}`} fill="none" stroke="#A9CCFF" strokeWidth={Math.max(3, 0.012 * D)} strokeLinecap="round" opacity={0.5} />
      </g>
      {meio ? meio(h) : null}
    </Svg>
    {frente ? <CenaB cam={cam} transparente fundo={null} chave={0.95} amb={1.0} rim={0.95} corChave="#E4ECFF" corRim="#FFD9B8" hemi={["#DCE6FF", "#141C36"]} corAmb="#C8D4F0">{frente(h)}</CenaB> : null}
    {topo ? <Svg>{topo(h)}</Svg> : null}
  </AbsoluteFill>);
};
export { c01, mix, POSE };
