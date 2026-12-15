// Cenas com o Palito do Short "espinha": S01 (o gancho: close vesgo apertando a espinha ao lado do nariz, a linha de luz
// coral até o cérebro de vidro), S04 (o rosto de frente, calmo, com os três pontos de luz; T3 = recuo do macro da pele),
// S12 (a cicatriz; T10 = recuo da bochecha até o Palito inteiro diante do espelho) e S13 (a espinha nova; T11 = push-in
// até o close do quadro 0: o quadro 1559 É o quadro 0). O Palito é recorte 2D (SVG) com a cabeça presa a um ponto 3D do
// banheiro de maquete; a espinha, os dedos, a linha e o cérebro são 3D numa camada ortográfica por cima (unidade = px).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, c01, lente, mix, mixCor } from "../../kit/banho/base";
import { EXPR, POSE, PalitoG, mixExpr, mixPose, type ExprPalito, type PosePalito } from "../../kit/Palito";
import { BAN, Banheiro, CE, Cicatriz3D, CerebroVidro3D, Dedo3D, Espinha3D, Overlay3D, Tubo, brilhaM, curva, naCurva, px } from "../../kit/pele/espinha";
import { Halo3D } from "../../kit/sono/base";
import { projetar } from "../../kit/nanquim3d";
import { Rot, Rotulo, Rotulo2, Svg, Variante, bat, golpe, mola, sst, sua, useP } from "./comum";
import { B, FPS, QI, kTrans } from "./tempo";

const PI = Math.PI;
const N0 = EXPR.neutro;
// ---------- expressões ----------
export const VESGO: ExprPalito = { ...N0, palE: 0.3, palD: 0.28, pup: 0.82, oxE: 0.85, oyE: 0.8, oxD: -0.85, oyD: 0.8, sobE: -12, sobD: -12, syE: 0.025, syD: 0.025, bw: 0.17, ba: 0.22, bs: -0.25, bt: -11, bk: 0.7, den: 0.75, nar: 1, tuf: 0.15 };
export const CALMO: ExprPalito = { ...N0, palE: 0.06, palD: 0.06, pup: 1, bri: 0.6, sobE: -4, sobD: -4, syE: -0.025, syD: -0.025, bw: 0.26, ba: 0.04, bs: 0.3, nar: 1 };
export const CHATEADO: ExprPalito = { ...N0, palE: 0.38, palD: 0.38, pup: 0.9, oxE: 0.5, oxD: 0.5, oyE: 0.35, oyD: 0.35, sobE: 17, sobD: 17, syE: -0.01, syD: -0.01, bw: 0.17, ba: 0, bs: -0.75, nar: 1 };
export const PENSANDO: ExprPalito = { ...N0, palE: 0.1, palD: 0.1, oxE: 0.55, oyE: -0.3, oxD: 0.55, oyD: -0.3, sobE: -14, syE: -0.05, sobD: 6, bw: 0.13, ba: 0, bs: -0.1, bt: 6, nar: 1 };

/** piscada dirigida: fecha e abre em 10 quadros a partir de `em` (s) */
export const piscada = (t: number, em: number) => Math.sin(PI * c01((t - em) / (10 / 60))) ** 2;
// ---------- o rosto em "unidades de D" (centro da cabeça; y para baixo, como o PalitoG) ----------
export const ROSTO = {
  esp: (perf = 0): [number, number] => [0.1 + 0.2 * perf, 0.12],
  nariz: (perf = 0): [number, number] => [0.17 * perf, -0.03],
  boca: (s: number, perf = 0, bw = 0.26): [number, number] => [0.17 * perf * 1.15 + s * (bw / 2) * (1 - 0.42 * Math.abs(perf)), 0.225],
};
/** linha de luz coral (unidades de D, y para baixo): da espinha, pela lateral do nariz, entre os olhos, até o cérebro */
const LINHA: [number, number][] = [[0.1, 0.1], [0.07, 0.04], [0.04, -0.01], [0.012, -0.07], [0, -0.15], [0, -0.23], [0, -0.3]];
const CER = { y: -0.39, s: 0.12 };
/** do sistema do rosto (u, v para baixo, z) para o local do grupo (y para cima) */
const L = (u: number, v: number, z = 0): Vec3 => [u, -v, z];
const curvaLinha = () => curva("linhaCoral", LINHA.map(([u, v]) => L(u, v, 0.08)));

// ---------- câmeras do banheiro ----------
/** a cabeça do Palito no banheiro (m): diâmetro da cabeça 0,5 m (recorte 2D); pés no chão */
export const CABECA: Vec3 = [-0.15, 1.0, -0.45];
const DW = 0.5;
/** o close do quadro 0 (lente 85 mm): cabeça em (540, 1000) com D = 790 px (≥ 768 = 40% da altura) */
const D_CLOSE = 790, Y_CLOSE = 1000;
const camClose = (): Cam => { const fov = lente(85), d = (DW * 960) / (Math.tan((fov * PI) / 360) * D_CLOSE), ppu = D_CLOSE / DW, dy = (Y_CLOSE - 960) / ppu; return { pos: [CABECA[0], CABECA[1] + dy, CABECA[2] + d], alvo: [CABECA[0], CABECA[1] + dy, CABECA[2]], fov, rolagem: 0 }; };
export const CAM_CLOSE = camClose();
const mixC = (a: Cam, b: Cam, k: number): Cam => ({ pos: [mix(a.pos[0], b.pos[0], k), mix(a.pos[1], b.pos[1], k), mix(a.pos[2], b.pos[2], k)], alvo: [mix(a.alvo[0], b.alvo[0], k), mix(a.alvo[1], b.alvo[1], k), mix(a.alvo[2], b.alvo[2], k)], fov: mix(a.fov ?? 30, b.fov ?? 30, k), rolagem: 0 });
/** câmera apontada para um ponto da cabeça (u, v em D, y para baixo) a `d` m com a lente `mm`, deslocada (dx, dy) m */
const camRosto = (u: number, v: number, d: number, mm: number, dx = 0, dy = 0): Cam => { const a: Vec3 = [CABECA[0] + u * DW, CABECA[1] - v * DW, CABECA[2]]; return { pos: [a[0] + dx, a[1] + dy, a[2] + d], alvo: a, fov: lente(mm), rolagem: 0 }; };

// ---------- o Palito no banheiro ----------
export type EstPal = {
  cam: Cam; cab?: Vec3; expr: ExprPalito; pose?: PosePalito; alvoE?: [number, number]; alvoD?: [number, number]; perf?: number; pisca?: number; t: number; esc?: number; corpo?: boolean;
  /** a espinha (escala, estufa, brilho), a cicatriz, os dedos 3D (de → até, em D), a linha coral (até 0–1, brilho), o cérebro (op, pulso), os pontos de luz */
  esp?: { s: number; estufa: number; brilho: number }; cic?: number;
  dedos?: { de: [number, number]; ate: [number, number] }[]; dedoS?: number;
  linha?: { ate: number; brilho: number; fase: number; corre: number }; cer?: { op: number; pulso: number; s: number };
  pontos?: number[]; reflexo?: number; blur?: number; esc2d?: number; rim?: number;
};
export const cabecaTela = (cam: Cam, cab: Vec3 = CABECA) => { const q = projetar(cam, cab); return { x: q.x, y: q.y, D: DW * q.ppu, prof: q.prof }; };
/** quadro completo de banheiro + Palito + camada 3D. `zoom` = push-in em CSS (1,00–1,05) em volta de (540, 1000) */
export const CenaBanheiro: React.FC<{ e: EstPal; zoom?: number }> = ({ e, zoom = 1 }) => {
  const cab = e.cab ?? CABECA, h = cabecaTela(e.cam, cab), perf = e.perf ?? 0, D = h.D * (e.esc ?? 1), x = h.x, y = h.y;
  const pe = projetar(e.cam, [cab[0], 0, cab[2]]);
  const esp = ROSTO.esp(perf);
  const espelho = projetar(e.cam, BAN.espelho), rEsp = BAN.rEsp * espelho.ppu;
  return (<AbsoluteFill style={{ transform: zoom !== 1 ? `scale(${zoom})` : undefined, transformOrigin: "540px 1000px" }}>
    <AbsoluteFill style={{ filter: (e.blur ?? 0) > 0.05 ? `blur(${e.blur}px)` : undefined }}>
      <CenaB cam={e.cam} alvo={[0, 1, -0.6]} area={2.2} fundo="#2A211B" chave={0.85} amb={0.9} rim={0.9} corChave="#FFE2B0" corRim="#9EC4FF" hemi={["#FFF1D6", "#2A1C14"]}><Banheiro /></CenaB>
    </AbsoluteFill>
    {/* recorte frio na borda direita e vinheta quente */}
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(40,20,10,0.28) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 72%, rgba(80,130,220,0.16) 100%)" }} />
    {(e.reflexo ?? 0) > 0.01 && espelho.prof > 0 ? <Reflexo x={espelho.x} y={espelho.y} R={rEsp} e={e} op={e.reflexo!} /> : null}
    <Svg>
      {e.corpo !== false && pe.prof > 0 ? <ellipse cx={pe.x} cy={pe.y + 0.02 * D} rx={0.6 * D} ry={0.08 * D} fill="#000000" opacity={0.3} /> : null}
      <PalitoG x={x} y={y} D={D} ancora="cabeca" expr={{ ...e.expr, perf }} pose={e.pose ?? POSE.emPe} t={e.t} piscaAuto={false} pisca={e.pisca ?? 0} alvoE={e.alvoE} alvoD={e.alvoD} corpo={e.corpo !== false} tracoPx={Math.max(14, 0.054 * D)} maoPx={Math.max(22, 0.084 * D)} />
      {/* recorte frio: arco azul na borda da cabeça */}
      {(e.rim ?? 1) > 0.01 ? <path d={`M ${x + 0.5 * D * Math.cos(-1.1)} ${y + 0.5 * D * Math.sin(-1.1)} A ${0.5 * D} ${0.5 * D} 0 0 1 ${x + 0.5 * D * Math.cos(0.75)} ${y + 0.5 * D * Math.sin(0.75)}`} fill="none" stroke="#A9CCFF" strokeWidth={Math.max(3, 0.014 * D)} strokeLinecap="round" opacity={0.55 * (e.rim ?? 1)} /> : null}
    </Svg>
    <Overlay3D>
      <group position={px(x, y, 0)} scale={[D, D, D]}>
        {e.esp && e.esp.s > 0.002 ? <Espinha3D p={L(esp[0], esp[1], 0.02)} r={0.055} estufa={e.esp.estufa} brilho={e.esp.brilho} s={e.esp.s} k="rosto" /> : null}
        {(e.cic ?? 0) > 0.002 ? <Cicatriz3D p={L(esp[0], esp[1], 0.01)} r={0.04} s={e.cic} /> : null}
        {(e.dedos ?? []).map((d, i) => <Dedo3D key={i} de={L(d.de[0], d.de[1], 0.06)} ate={L(d.ate[0], d.ate[1], 0.09)} r={0.03} s={e.dedoS ?? 1} />)}
        {e.linha && e.linha.ate > 0.002 ? <LinhaCoral {...e.linha} /> : null}
        {e.cer && e.cer.op > 0.003 ? <CerebroVidro3D p={L(0, CER.y, 0.12)} s={CER.s * e.cer.s} pulso={e.cer.pulso} op={e.cer.op} k="close" transm={false} /> : null}
        {(e.pontos ?? []).map((k, i) => { if (k <= 0.003) return null; const p = i === 0 ? ROSTO.nariz(perf) : ROSTO.boca(i === 1 ? -1 : 1, perf, e.expr.bw); return <PontoLuz key={i} p={L(p[0], p[1], 0.1)} k={k} i={i} t={e.t} />; })}
      </group>
    </Overlay3D>
  </AbsoluteFill>);
};
/** a linha de luz coral (até 0–1) com contas de luz correndo em período de 40 quadros (fase em quadros) e o pulso que corre */
const LinhaCoral: React.FC<{ ate: number; brilho: number; fase: number; corre: number }> = ({ ate, brilho, fase, corre }) => {
  const c = curvaLinha();
  return (<group>
    <Tubo c={c} k="lc" r={0.009} ate={ate} m={brilhaM("linhaC", CE.coral, 1.1 + 0.9 * brilho)} ordem={3} />
    <Tubo c={c} k="lcH" r={0.02} ate={ate} m={brilhaM("linhaH", CE.coral, 0.8, 0.22 + 0.12 * brilho)} ordem={2} />
    {[0, 1, 2].map((j) => { const u = (((fase / 40 + j / 3) % 1) + 1) % 1; if (u > ate) return null; return <Halo3D key={j} p={naCurva(c, u)} r={0.035} cor={CE.coral} a={0.55 * Math.sin(PI * u)} k={`hLc${j}`} />; })}
    {corre > 0.001 && corre < 0.999 ? <Halo3D p={naCurva(c, corre)} r={0.07} cor="#FFB3A3" a={Math.sin(PI * corre)} k="hCorre" /> : null}
  </group>);
};
const PontoLuz: React.FC<{ p: Vec3; k: number; i: number; t: number }> = ({ p, k, i, t }) => (<group position={p}>
  <Halo3D p={[0, 0, 0]} r={0.05 * k} cor={CE.mant} a={0.9 * Math.min(1, k * 1.5)} k={`hP${i}`} />
  <mesh scale={0.016 * k}><sphereGeometry args={[1, 20, 14]} /><primitive object={brilhaM(`ponto${i}`, CE.mant, 1.6)} attach="material" /></mesh>
  <mesh scale={[0.03 + 0.05 * c01(k * 1.2 - 0.1), 0.03 + 0.05 * c01(k * 1.2 - 0.1), 1]}><torusGeometry args={[1, 0.06, 8, 64]} /><primitive object={brilhaM(`anelP${i}`, CE.mant, 1.2, 0.85 * (1 - 0.5 * c01(k - 0.6)) * (0.85 + 0.15 * Math.sin(2 * PI * t / 0.65 + i)))} attach="material" /></mesh>
</group>);
/** o reflexo no espelho: o mesmo Palito virado para o outro lado, dentro do círculo com borda suave (feather ≥ 12 px) */
const Reflexo: React.FC<{ x: number; y: number; R: number; e: EstPal; op: number }> = ({ x, y, R, e, op }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, ""), perf = -(e.perf ?? 0), D = 0.95 * R, hx = x - 0.12 * R, hy = y + 0.05 * R, f = Math.max(12, 0.08 * R), in0 = Math.max(0, 1 - f / R);
  const ex = hx + (-0.1 + 0.2 * perf) * D, ey = hy + 0.12 * D;
  return (<Svg>
    <defs>
      <radialGradient id={`${id}g`}><stop offset={in0} stopColor="#FFFFFF" /><stop offset="1" stopColor="#000000" /></radialGradient>
      <mask id={`${id}m`}><circle cx={x} cy={y} r={R} fill={`url(#${id}g)`} /></mask>
      <radialGradient id={`${id}c`}><stop offset="0" stopColor="#B4566A" stopOpacity="0.9" /><stop offset="1" stopColor="#C9677A" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}p`}><stop offset="0" stopColor={CE.creme} /><stop offset="0.35" stopColor={CE.domo} /><stop offset="1" stopColor={CE.domo} stopOpacity="0" /></radialGradient>
    </defs>
    <g mask={`url(#${id}m)`} opacity={op * 0.88}>
      <circle cx={x} cy={y} r={R} fill="#9DB5C4" opacity={0.35} />
      <PalitoG x={hx} y={hy} D={D} ancora="cabeca" expr={{ ...e.expr, perf }} pose={POSE.emPe} t={e.t} piscaAuto={false} pisca={e.pisca ?? 0} tracoPx={Math.max(6, 0.054 * D)} maoPx={Math.max(10, 0.084 * D)} />
      {(e.cic ?? 0) > 0.01 ? <ellipse cx={ex} cy={ey} rx={0.05 * D * e.cic!} ry={0.04 * D * e.cic!} fill={`url(#${id}c)`} /> : null}
      {e.esp && e.esp.s > 0.01 ? <circle cx={ex} cy={ey} r={0.06 * D * e.esp.s} fill={`url(#${id}p)`} /> : null}
      <rect x={x - R} y={y - R} width={2 * R} height={2 * R} fill="#CFE0EA" opacity={0.12} />
    </g>
  </Svg>);
};

// =====================================================================================================================
// S01 — o gancho (quadros 0–131). Estado do close em função de τ (quadros desde o quadro 0; τ ≤ 0 = estado inicial):
// fases periódicas (dividem 1560): cérebro 60, contas da linha 40, tremor dos dedos 12, respiração 78, pulso da ponta 30.
// =====================================================================================================================
export const DEDOS_APERTO = (aperta: number, tau: number) => { const tr = 0.0025 * Math.sin((2 * PI * tau) / 12), a = 0.012 * aperta; return [
  { de: [-0.075, 0.34] as [number, number], ate: [0.035 + a + tr, 0.15] as [number, number] },
  { de: [0.33, 0.33] as [number, number], ate: [0.168 - a - tr, 0.148] as [number, number] },
]; };
export const estadoClose = (tau: number, txtBat = true): EstPal => {
  const t = tau / FPS, b = B.s01;
  const aperta = txtBat ? bat(t, b.aperta, 14) : 0, corre = txtBat && t >= b.linha ? c01((t - b.linha) / 0.38) : 0, pul = txtBat ? golpe(t, b.pulsa, 9 / 60, 0.4) : 0, olho = txtBat ? bat(t, b.olho, 14) : 0, br = txtBat ? golpe(t, b.brilho, 9 / 60, 0.5) : 0;
  const cerP = 0.5 + 0.5 * Math.cos((2 * PI * tau) / 60);
  const expr: ExprPalito = { ...VESGO, palD: mix(VESGO.palD, 0, olho), abre: 1 + 0.12 * olho, sobD: mix(VESGO.sobD, 4, olho), syD: mix(VESGO.syD, -0.03, olho) };
  return {
    cam: CAM_CLOSE, expr, t: tau / FPS, pisca: txtBat ? piscada(t, 1.02) : 0, alvoE: [-0.075, 0.34], alvoD: [0.33, 0.33], dedos: DEDOS_APERTO(0.6 + 0.4 * aperta, tau),
    esp: { s: 1, estufa: 0.5 + 0.5 * aperta, brilho: 0.25 + 0.15 * (0.5 + 0.5 * Math.cos((2 * PI * tau) / 30)) + 0.6 * br },
    linha: { ate: 1, brilho: 0.4 + 0.6 * 4 * corre * (1 - corre), fase: tau, corre }, cer: { op: 1, pulso: 0.18 * cerP + 0.8 * pul, s: 1 }, blur: 6, rim: 1,
  };
};
export const S01: React.FC = () => {
  const { f } = useP(1), tau = f, zoom = 1 + 0.05 * sua(tau / FPS, 0, 131 / FPS);
  return <AbsoluteFill style={{ backgroundColor: CE.noite }}><CenaBanheiro e={estadoClose(tau)} zoom={zoom} /></AbsoluteFill>;
};

// =====================================================================================================================
// S04 — o rosto: nariz e cantos da boca (T3 = recuo do macro da bochecha até o rosto inteiro, lente 300 → 85 mm)
// =====================================================================================================================
/** fim do recuo: rosto de frente, cabeça ~45% da altura (D ≈ 864 px) */
const D_S04 = 864;
const camS04Fim = (): Cam => { const fov = lente(85), d = (DW * 960) / (Math.tan((fov * PI) / 360) * D_S04), dy = (990 - 960) / (D_S04 / DW); return { pos: [CABECA[0], CABECA[1] + dy, CABECA[2] + d], alvo: [CABECA[0], CABECA[1] + dy, CABECA[2]], fov, rolagem: 0 }; };
export const cam04 = (f: number): Cam => {
  const k = kTrans("T3", f), en = mola((f - QI(4)) / FPS, B.s04.entra - QI(4) / FPS, 0.7);
  const ini = camRosto(0.1, 0.12, 1.4 + 0.06 * (1 - en), 300), fim = camS04Fim();
  const c = mixC(ini, fim, k); return { ...c, fov: lente(mix(300, 85, Math.pow(k, 0.55))) };
};
export const S04: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, p1 = bat(t, b.p1, 16), p2 = bat(t, b.p2, 16), p3 = bat(t, b.p3, 16);
  // os olhos seguem os pontos: nariz (cima), canto esquerdo, canto direito
  const olhar = p3 > 0.01 ? [0.6, 0.55] : p2 > 0.01 ? [-0.6, 0.55] : p1 > 0.01 ? [0, -0.2] : [0, 0];
  const kk = p3 > 0.01 ? p3 : p2 > 0.01 ? p2 : p1;
  const ant = p3 > 0.01 ? [-0.6, 0.55] : p2 > 0.01 ? [0, -0.2] : [0, 0];
  const ox = mix(ant[0], olhar[0], kk), oy = mix(ant[1], olhar[1], kk);
  const expr: ExprPalito = { ...CALMO, oxE: ox, oxD: ox, oyE: oy, oyD: oy };
  const e: EstPal = { cam: cam04(f), expr, t, pisca: piscada(t, 8.12), esp: { s: 1, estufa: 0, brilho: 0.2 }, pontos: [p1, p2, p3], blur: 4, rim: 0.7 };
  return (<AbsoluteFill style={{ backgroundColor: CE.noite }}>
    <CenaBanheiro e={e} />
    <Rotulo t={t} em={b.p1} texto="ENTRE O NARIZ E A BOCA" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — a cicatriz (T10 = recuo da bochecha até o Palito inteiro diante do espelho; 85 → 24 mm)
// =====================================================================================================================
const CAM12_FIM: Cam = { pos: [0.18, 0.78, 1.75], alvo: [0.2, 0.6, -0.55], fov: lente(24), rolagem: 0 };
export const cam12 = (f: number): Cam => {
  const k = kTrans("T10", f), en = mola((f - QI(12)) / FPS, B.s12.entra - QI(12) / FPS, 0.7);
  const ini = camRosto(0.1, 0.12, 0.9 + 0.05 * (1 - en), 85), drift = 0.02 * ((f - QI(12)) / 117);
  const c = mixC(ini, CAM12_FIM, k); return { ...c, pos: [c.pos[0] + drift, c.pos[1], c.pos[2]], fov: lente(mix(85, 24, Math.pow(k, 0.6))) };
};
export const estado12 = (f: number): EstPal => {
  const t = f / FPS, b = B.s12, k = kTrans("T10", f), dedo = bat(t, b.dedo, 16) * (1 - bat(t, b.dedo + 0.55, 16)), cha = bat(t, b.dedo, 16), sus = golpe(t, b.suspira, 0.25, 0.5), anda = bat(t, b.suspira, 24);
  const perf = 0.5 * sst(0.2, 1, k), esp = ROSTO.esp(perf);
  const expr = mixExpr(mixExpr(CALMO, CHATEADO, 0.35), CHATEADO, cha);
  const cab: Vec3 = [CABECA[0] + 0.07 * anda, CABECA[1] - 0.01 * sus, CABECA[2]];
  return {
    cam: cam12(f), cab, expr: { ...expr, palE: Math.max(expr.palE, 0.85 * sus), palD: Math.max(expr.palD, 0.85 * sus) }, perf, t, cic: 1, pisca: piscada(t, 22.2),
    pose: mixPose(POSE.emPe, { ...POSE.emPe, tr: 4, cab: 6 }, sus),
    alvoD: dedo > 0.01 ? [mix(0.42, esp[0] + 0.1, dedo), mix(0.75, esp[1] + 0.09, dedo)] : undefined,
    dedos: dedo > 0.01 ? [{ de: [esp[0] + 0.1, esp[1] + 0.09], ate: [esp[0] + 0.02, esp[1] + 0.01] }] : [], dedoS: c01(dedo * 3),
    reflexo: sst(0.45, 0.9, k), blur: mix(3, 0, k), rim: 0.6,
  };
};
export const S12: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(12), b = B.s12;
  return (<AbsoluteFill style={{ backgroundColor: CE.noite }}>
    <CenaBanheiro e={estado12(f)} />
    <Rotulo2 t={t} a={[b.texto, "CICATRIZ", "coral"]} b={[b.texto2, "É COMUM", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — antes de apertar, lembra: (T11 = push-in do espelho até o close do quadro 0; o quadro 1559 = estado do quadro 0)
// =====================================================================================================================
const CAM13_INI: Cam = { pos: [0.3, 0.95, 3.35], alvo: [0.12, 0.66, -0.5], fov: lente(35), rolagem: 0 };
export const FIM_Q = 1559;
export const cam13 = (f: number): Cam => {
  const k = kTrans("T11", f), en = mola((f - QI(13)) / FPS, B.s13.entra - QI(13) / FPS, 0.7);
  const ini: Cam = { ...CAM13_INI, pos: [CAM13_INI.pos[0] - 0.04 * (1 - en), CAM13_INI.pos[1], CAM13_INI.pos[2] + 0.12 * (1 - en)] };
  const c = mixC(ini, CAM_CLOSE, k); return { ...c, fov: lente(mix(35, 85, Math.pow(k, 0.7))) };
};
export const estado13 = (f: number): EstPal => {
  const t = f / FPS, b = B.s13, k = kTrans("T11", f), tau = f - FIM_Q;
  const fin = estadoClose(tau, false); // o estado do quadro 0 (τ ≤ 0)
  const sobe = bat(t, b.dedos, 24), enc = bat(t, b.encosta, 18), linha = sst(b.encosta, b.encosta + 0.42, t), cer = bat(t, b.texto2, 18);
  const perf = 0.45 * (1 - sst(0.15, 0.85, k));
  // os dedos: soltos ao lado do corpo → sobem e param no ar perto do rosto → encostam (estado do quadro 0)
  const ar = [{ de: [-0.16, 0.42] as [number, number], ate: [-0.04, 0.24] as [number, number] }, { de: [0.42, 0.4] as [number, number], ate: [0.26, 0.24] as [number, number] }];
  const fd = fin.dedos!, mm = (a: [number, number], c: [number, number]): [number, number] => [mix(a[0], c[0], enc), mix(a[1], c[1], enc)];
  const dedos = [0, 1].map((i) => ({ de: mm(ar[i].de, fd[i].de), ate: mm(ar[i].ate, fd[i].ate) }));
  const pens = sst(b.entra, b.entra + 0.3, t) * (1 - enc);
  const expr = mixExpr(mixExpr(CALMO, PENSANDO, pens), fin.expr, enc);
  const solto: [number, number][] = [[-0.55, 1.05], [0.55, 1.05]];
  const alvoE: [number, number] = [mix(solto[0][0], ar[0].de[0], sobe) + (fin.alvoE![0] - ar[0].de[0]) * enc, mix(solto[0][1], ar[0].de[1], sobe) + (fin.alvoE![1] - ar[0].de[1]) * enc];
  const alvoD: [number, number] = [mix(solto[1][0], ar[1].de[0], sobe) + (fin.alvoD![0] - ar[1].de[0]) * enc, mix(solto[1][1], ar[1].de[1], sobe) + (fin.alvoD![1] - ar[1].de[1]) * enc];
  const entra = mola(t, b.entra, 0.7);
  return {
    ...fin, cam: cam13(f), perf, expr, t: tau / FPS, pisca: piscada(t, 24.22), alvoE, alvoD, dedos, dedoS: c01(sobe * 1.4), esc: 0.94 + 0.06 * entra,
    esp: { s: 1, estufa: mix(0.15, fin.esp!.estufa, enc), brilho: mix(0.3, fin.esp!.brilho, enc) },
    linha: { ...fin.linha!, ate: linha }, cer: { ...fin.cer!, op: cer, s: 0.6 + 0.4 * cer },
    reflexo: 1 - sst(0.05, 0.45, k), blur: 6 * sst(0.3, 1, k), rim: sst(0.4, 1, k),
  };
};
export const S13: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(13), b = B.s13, v = React.useContext(Variante);
  const e = f >= FIM_Q ? estadoClose(f - FIM_Q, false) : estado13(f);
  const mostra = txt && !(v === "tiktok" && f >= 1460);
  return (<AbsoluteFill style={{ backgroundColor: CE.noite }}>
    <CenaBanheiro e={e} />
    {mostra ? <>
      <Rot texto="ANTES DE APERTAR" em={b.texto} t={t} tom="menta" y={430} ate={b.texto2 - 4 / FPS} />
      {t >= b.texto2 ? <Rot texto="LEMBRA:" em={b.texto2 + 4 / FPS} t={t} tom="menta" y={430} ate={b.gancho - 6 / FPS} /> : null}
    </> : null}
  </AbsoluteFill>);
};
export { mixCor };
