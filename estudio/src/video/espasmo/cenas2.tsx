// Cenas do FENÔMENO do Short "espasmo" (sem o personagem, exceto o fim da S08): S03 (o corpo de vidro pega no sono e os
// músculos relaxam, T2), S04 (o cérebro e o tronco encefálico aceso, T3), S05 (a tela com o holograma do Palito caindo,
// T4), S06 (o tronco encefálico dispara o sinal), S07 (o sinal desce pela coluna e se divide pelos nervos, T5), S08 (o
// tranco: músculos contraem, o corpo levanta, volta a ser o desenho do Palito, T6), S09 (o prédio de dez janelas, T7) e
// S10 (o criado-mudo com café e celular, T8).
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, G, bola, c01, hash, mat, mix, std } from "../../kit/banho/base";
import { Halo3D, acende, caixa, matE } from "../../kit/sono/base";
import { CE, CORPO, CURVA_COLUNA, Celular, CerebroVidro, Cidade, CorpoVidro, CriadoMudo, Predio, SetaVidro, Sinal, TRONCO_A, TRONCO_B, TelaVidro, TrianguloAlerta, U_QUADRIL, Xicara, curva } from "../../kit/sono/espasmo";
import { mixExpr, mixPose, POSE } from "../../kit/Palito";
import { HoloPalito, Luz, Luzinhas, PalCama, Rotulo, Rotulo2, Svg, bat, camMM, golpe, graus, lin, mixOrb, mola, pulso, rotEixo, sst, sua, useP, type Orb } from "./comum";
import { CamaQ, PESADO, POSE_LADO, QuartoNoite, SUSTO, tr, type PropsCena } from "./cenas";
import { B, FPS, QI, kTrans } from "./tempo";

const PI = Math.PI;
/** ondas do sono: 3 anéis; fase integrada (o período passa de 1,0 s a 1,6 s na batida "mais largas e mais lentas") */
export const ondasSono = (t: number, t0: number, tLento: number, n = 3) => {
  if (t < t0) return [];
  const ph = t < tLento ? (t - t0) / 1.0 : (tLento - t0) / 1.0 + (t - tLento) / 1.6;
  return Array.from({ length: n }, (_, i) => { const u = ph / 1.0 - i / n; return u <= 0 ? 0 : u % 1; });
};

// =====================================================================================================================
// S03 — PEGA NO SONO, OS MÚSCULOS RELAXAM (T2: guindaste descendo do cérebro, pelo pescoço e ombro, até o braço)
// =====================================================================================================================
const O3a: Orb = { c: [-0.67, 0.72, 0.0], r: 0.78, yaw: graus(24), el: graus(38), mm: 40 };
const O3b: Orb = { c: [-0.16, 0.58, 0.19], r: 0.62, yaw: graus(12), el: graus(34), mm: 40 };
export const cam03 = (f: number): Cam => { const k = kTrans("T2", f), d = 0.05 * c01((f - QI(3)) / 18); return mixOrb({ ...O3a, r: O3a.r + 0.05 - d }, O3b, k); };
export const estadoMusc03 = (t: number) => { const b = B.s03; return { mostra: tr(t, b.ombro, 16), tB: 1 - tr(t, b.relaxa, 18), tP: 1 - tr(t, b.perna, 18), aB: tr(t, b.texto2, 18), aP: tr(t, b.perna + 0.08, 18) }; };
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f), ent = mola(t, b.entra - 0.08, 0.6), m = estadoMusc03(t);
  const ondas = ondasSono(t, b.texto, b.ondas);
  return (<AbsoluteFill>
    <QuartoNoite cam={cam} t={t} lua={0.75} luz={0.72} cama={{ covinha: { x: -0.18, z: 0.22, r: 0.16, prof: 0.012 + 0.03 * m.aB } }}>
      <CorpoVidro t={t} k="s03" op={0.85 + 0.15 * ent} sono={0.35 * sst(t, b.texto, 7.6)} vigia={0.12} ondas={ondas} tensaoBraco={m.tB} tensaoPerna={m.tP} mostraMusc={m.mostra} afundaBraco={m.aB} afundaPerna={m.aP} />
    </QuartoNoite>
    <Rotulo2 t={t} a={[b.texto, "PEGA NO SONO", "mant"]} b={[b.texto2, "MÚSCULOS RELAXAM", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// CONJUNTO DO CÉREBRO GRANDE (S04–S06): cérebro de raio ~1 na origem, tronco encefálico e o começo da coluna embaixo
// =====================================================================================================================
const COL_B = curva([[0, -0.75, -0.24], TRONCO_B, [0, -1.45, -0.4], [0, -1.85, -0.45], [0, -2.4, -0.47], [0, -3.2, -0.48]], 0.4);
const VertebrasB: React.FC<{ luz: number[] }> = ({ luz }) => (<group>
  <mesh geometry={G("medulaB", () => new THREE.TubeGeometry(curva([[0, -1.1, -0.34], [0, -1.6, -0.42], [0, -2.4, -0.47], [0, -3.4, -0.48]]), 60, 0.05, 12, false))} material={acende(matE("medulaBM", CE.lavandaL, { transparent: true, opacity: 0.8 }), 0.35, CE.lavanda)} />
  {Array.from({ length: 6 }, (_, i) => { const y = -1.35 - 0.36 * i, z = -0.42 - 0.012 * i, l = c01(luz[i] ?? 0); const mm = mat(`vertB${i}`, () => new THREE.MeshPhysicalMaterial({ color: CE.marfim, transparent: true, opacity: 0.55, roughness: 0.15, clearcoat: 1, emissive: new THREE.Color(CE.mant), emissiveIntensity: 0, depthWrite: false })) as THREE.MeshPhysicalMaterial; mm.emissiveIntensity = 1.6 * l;
    return (<group key={i} position={[0, y, z]}>
      <mesh geometry={G("vertBG", () => new THREE.CylinderGeometry(0.2, 0.2, 0.22, 32))} material={mm} renderOrder={3} />
      <mesh geometry={caixa(0.08, 0.16, 0.26, 0.4, 2)} material={mm} position={[0, 0, -0.2]} rotation={[0.5, 0, 0]} renderOrder={3} />
    </group>); })}
</group>);
const Grande: React.FC<{ cam: Cam; children: React.ReactNode; luz?: number }> = ({ cam, children, luz = 1 }) => (
  <CenaB cam={cam} fundo={null} transparente alvo={[0, -0.3, 0]} chave={0.8 * luz} amb={0.8 * luz} rim={1.5 * luz} corChave="#CFE0FF" hemi={["#AFC2F0", "#141B2C"]} corAmb="#B8C6EE" corRim={CE.lua} near={0.02} far={60}>
    <pointLight position={[2, 1.5, 3]} intensity={1.2 * luz} distance={0} decay={0} color={CE.lilasL} />
    {children}
  </CenaB>
);
/** paralaxe do bokeh a partir do giro da câmera */
const para = (cam: Cam) => { const dx = cam.pos[0] - cam.alvo[0], dz = cam.pos[2] - cam.alvo[2]; return { dx: -240 * Math.atan2(dx, dz), dy: 300 * (cam.alvo[1]) }; };

// =====================================================================================================================
// S04 — UMA PARTE DO CÉREBRO (T3: órbita de 40° até ficar de frente para o tronco encefálico aceso)
// =====================================================================================================================
const O4a: Orb = { c: [0, -0.25, -0.05], r: 4.6, yaw: graus(88), el: graus(6), mm: 50 };
const O4b: Orb = { c: [0, -0.6, -0.2], r: 4.1, yaw: graus(124), el: graus(2), mm: 50 };
export const cam04 = (f: number): Cam => { const k = kTrans("T3", f), d = 0.25 * c01((f - QI(4)) / 18); return mixOrb({ ...O4a, r: O4a.r + 0.25 - d }, O4b, k); };
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f), ent = mola(t, b.entra - 0.08, 0.6), p = para(cam);
  const sono = 0.35 + 0.65 * lin(t, b.escurece, b.escurece + 10 / FPS), vigia = 0.12 + 0.88 * tr(t, b.texto, 14), pul = golpe(t, b.pulsa, 10 / FPS, 0.35);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={p.dx} dy={p.dy} op={1 - 0.35 * sono} />
    <Grande cam={cam}>
      <group rotation={[0, 0.15 * (t - 7.8), 0]} scale={0.9 + 0.1 * ent}>
        <CerebroVidro p={[0, 0, 0]} s={1} sono={sono} vigia={vigia} pulso={pul} ondas={ondasSono(t, 7.3, 8.0)} k="s04" />
        <VertebrasB luz={[]} />
      </group>
    </Grande>
    <Rotulo t={t} em={b.texto} texto="UMA PARTE DO CÉREBRO" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — CONFUNDE COM QUEDA (dentro do tronco encefálico aceso: a tela de vidro com o holograma; T4: push-in lento)
// =====================================================================================================================
export const TELA5: Vec3 = [0, 0, 0];
export const cam05 = (f: number): Cam => { const k = kTrans("T4", f), d = 0.15 * c01((f - QI(5)) / 18); return camMM([0.12 * (1 - k), 0.05, mix(3.35 + 0.15 - d, 1.95, k)], [0, 0.02, 0], 40); };
const ParedeTronco: React.FC<{ t: number; pul: number }> = ({ t, pul }) => {
  const m = mat("paredeTroncoM", () => new THREE.MeshPhysicalMaterial({ color: CE.coral, transparent: true, opacity: 0.32, roughness: 0.3, emissive: new THREE.Color(CE.coral), emissiveIntensity: 0.35, side: THREE.BackSide, depthWrite: false })) as THREE.MeshPhysicalMaterial;
  m.emissiveIntensity = 0.3 + 0.25 * pul;
  return (<group>
    <mesh geometry={G("paredeTroncoG", () => new THREE.CylinderGeometry(2.3, 2.3, 14, 48, 1, true))} material={m} rotation={[PI / 2, 0, 0]} position={[0, 0, -2]} />
    {/* fibras (fios coral-claros) ao longo da parede, correndo devagar */}
    {Array.from({ length: 14 }, (_, i) => { const a = (2 * PI * i) / 14 + 0.2 * hash(i, 1), r = 2.1; return <mesh key={i} geometry={G("fibraParede", () => new THREE.CylinderGeometry(0.012, 0.012, 14, 6))} material={acende(matE("fibraParedeM", CE.coralL, { transparent: true, opacity: 0.6 }), 0.5 + 0.3 * pul, CE.coral)} position={[r * Math.cos(a), r * Math.sin(a), -2 + 0.4 * Math.sin((2 * PI * t) / 1.1 + i)]} rotation={[PI / 2, 0, 0]} />; })}
    <Halo3D p={[0, 0, -6]} r={3.5} cor={CE.coral} a={0.35 + 0.15 * pul} k="fundoTronco" />
  </group>);
};
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f), sTela = mola(t, b.entra - 0.1, 0.6), pul = 0.5 + 0.5 * Math.cos((2 * PI * f) / 50);
  const seta = mola(t, b.alerta, 0.5), tri = mola(t, b.alerta + 0.06, 0.5), luzA = tr(t, b.alerta, 10);
  // o holograma: o braço afundando (linhas) → o Palito caindo de uma cama no vazio
  const q = projetar(cam, TELA5), ppu = q.ppu, w = 1.0 * ppu * sTela, h = 1.3 * ppu * sTela, x0 = q.x, y0 = q.y;
  const vira = tr(t, b.holo, 16), cai = c01((t - b.holo) / 1.25), afunda = sst(t, b.entra, b.holo);
  const Dh = 0.2 * ppu * sTela;
  return (<AbsoluteFill style={{ backgroundColor: "#160A10" }}>
    <CenaB cam={cam} fundo={null} transparente alvo={[0, 0, 0]} chave={0.8} amb={0.8} rim={1.2} corChave="#FFE0D6" hemi={["#FFC8BC", "#1A0C10"]} corAmb="#FFD2C6" corRim={CE.coralL} near={0.02} far={40}>
      <ParedeTronco t={t} pul={pul} />
      <TelaVidro p={TELA5} s={sTela} brilho={0.4 + 0.4 * luzA} />
      <SetaVidro p={[-0.34, 0.08, 0.12]} s={0.7 * seta} luz={luzA} />
      <TrianguloAlerta p={[0.3, 0.4, 0.14]} s={0.62 * tri} luz={luzA} />
    </CenaB>
    <Svg>
      {sTela > 0.05 ? <g opacity={c01(sTela)}>
        {/* o braço afundando no colchão (antes) */}
        <g opacity={1 - vira} fill="none" stroke={CE.mant} strokeWidth={Math.max(3, 0.012 * ppu)} strokeLinecap="round">
          <path d={`M ${x0 - 0.38 * w} ${y0 + 0.12 * h} Q ${x0} ${y0 + (0.12 + 0.06 * afunda) * h} ${x0 + 0.38 * w} ${y0 + 0.12 * h}`} />
          <path d={`M ${x0 - 0.3 * w} ${y0 - 0.02 * h + 0.05 * afunda * h} L ${x0 + 0.22 * w} ${y0 + 0.0 * h + 0.07 * afunda * h}`} strokeWidth={Math.max(6, 0.035 * ppu)} />
          <circle cx={x0 + 0.26 * w} cy={y0 + 0.005 * h + 0.07 * afunda * h} r={0.03 * ppu} fill={CE.mant} />
        </g>
        {/* a cama (linha) subindo e o Palito caindo no vazio */}
        <g opacity={vira}>
          <rect x={x0 - 0.3 * w} y={y0 - (0.36 + 0.06 * cai) * h} width={0.6 * w} height={0.05 * h} rx={0.02 * h} fill="none" stroke={CE.mant} strokeWidth={Math.max(3, 0.01 * ppu)} />
          {[0, 1, 2, 3].map((i) => { const ph = ((t * 1.6 + i * 0.25) % 1 + 1) % 1; return <line key={i} x1={x0 + (-0.32 + 0.2 * i) * w} y1={y0 + (0.42 - 0.7 * ph) * h} x2={x0 + (-0.32 + 0.2 * i) * w} y2={y0 + (0.5 - 0.7 * ph) * h} stroke={CE.mant} strokeWidth={Math.max(2, 0.006 * ppu)} strokeLinecap="round" opacity={0.5 * Math.sin(PI * ph)} />; })}
          <HoloPalito x={x0} y={y0 + (-0.18 + 0.32 * sua(cai, 0, 1)) * h} D={Dh} rot={-12 + 10 * cai} abre={0.5 + 0.5 * vira} t={t} op={vira} />
        </g>
      </g> : null}
    </Svg>
    <Rotulo t={t} em={b.texto} texto="CONFUNDE COM QUEDA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — DISPARA UM SINAL (macro do tronco encefálico; dolly lento descendo)
// =====================================================================================================================
export const cam06 = (f: number): Cam => { const t = f / FPS, k = sua(t, 11.4, 13.0), d = 0.2 * c01((f - QI(6)) / 18); return camMM([1.75 + d, mix(-0.55, -1.25, k), mix(-0.05, -0.2, k)], [0, mix(-0.75, -1.4, k), -0.32], 50); };
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f), ent = mola(t, b.entra - 0.08, 0.6), p = para(cam);
  const cont = golpe(t, b.dispara, 8 / FPS, 0.3), u = c01((t - b.dispara) / 0.75), uu = sua(u, 0, 1) * 0.62, fa = c01((t - b.faiscas) / 0.35);
  const luzV = [0, 1, 2, 3, 4, 5].map((i) => { const ui = 0.36 + 0.1 * i; return uu >= ui ? 1 - 0.5 * c01((uu - ui) / 0.3) : c01((uu - ui + 0.04) / 0.04); });
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={p.dx} dy={p.dy} op={0.7} />
    <Grande cam={cam}>
      <group scale={0.94 + 0.06 * ent}>
        <CerebroVidro p={[0, 0, 0]} s={1} sono={1} vigia={1} pulso={0.4 * (0.5 + 0.5 * Math.cos((2 * PI * f) / 30)) + cont} contrai={cont} k="s06" />
        <VertebrasB luz={luzV} />
        {t >= b.dispara ? <Sinal c={COL_B} u={uu} r={0.11} rastro={0.08} faisca={fa} semente={2} /> : null}
      </group>
    </Grande>
    <Rotulo t={t} em={b.texto} texto="DISPARA UM SINAL" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — DESCE PELA COLUNA (o corpo de vidro de lado, girado para ficar em pé no quadro: cabeça em cima; T5: travelling
// vertical descendo com o sinal, sempre no terço central)
// =====================================================================================================================
export const sinal07 = (t: number) => mix(0.05, U_QUADRIL, sua(t, 13.05, B.s07.divide));
export const raios07 = (t: number) => sua(t, B.s07.divide, 14.78);
const pontoCol = (u: number) => { const p = CURVA_COLUNA.getPointAt(c01(u)); return [p.x, p.y, p.z] as Vec3; };
export const cam07 = (f: number): Cam => {
  const k = kTrans("T5", f), d = 0.12 * c01((f - QI(7)) / 18);
  const xa = -0.42, xb = 0.08, x = mix(xa, xb, k), dist = mix(1.32 + d, 1.12, k);
  return { pos: [x, 0.58, dist], alvo: [x, 0.575, 0.05], fov: 2 * Math.atan(18 / 42) * 180 / PI, rolagem: -PI / 2 };
};
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f), ent = mola(t, b.entra - 0.08, 0.6);
  const s = sinal07(t), r = raios07(t), fa = c01((t - b.divide) / 0.35);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={0} dy={-600 * kTrans("T5", f)} op={0.85} />
    <CenaB cam={cam} fundo={null} transparente alvo={[-0.2, 0.58, 0]} chave={0.8} amb={0.85} rim={1.3} corChave="#CFE0FF" hemi={["#AFC2F0", "#141B2C"]} corAmb="#B8C6EE" corRim={CE.lua} near={0.02} far={30}>
      <group scale={0.97 + 0.03 * ent} position={[0, 0, 0]}>
        <mesh geometry={caixa(1.86, 0.16, 0.96, 0.3)} material={mat("colchao07", () => new THREE.MeshPhysicalMaterial({ color: "#2A3864", roughness: 0.8, transparent: true, opacity: 0.55, sheen: 1, sheenColor: new THREE.Color("#8FA8E0") }))} position={[0, 0.37, 0]} />
        <CorpoVidro t={t} k="s07" sono={0.8} vigia={0.8} tensaoBraco={0} tensaoPerna={0} afundaBraco={1} afundaPerna={1} sinal={s >= U_QUADRIL - 1e-6 && t > b.divide + 0.15 ? -1 : s} raioBraco={t >= b.divide ? r : 0} raioPerna={t >= b.divide ? r : 0} faisca={fa} />
        {/* o ponto do ombro e o do quadril acendem quando o sinal se divide */}
        {t >= b.divide ? [CORPO.ombro, CORPO.quadril].map((pp, i) => <Halo3D key={i} p={pp} r={0.07} cor={CE.mant} a={0.8 * Math.sin(PI * c01((t - b.divide) / 0.5))} k={`div${i}`} />) : null}
        <Halo3D p={pontoCol(s)} r={0.06} cor={CE.mant} a={t < b.divide + 0.2 ? 0.5 : 0} k="sinal07" />
      </group>
    </CenaB>
    <Rotulo t={t} em={b.texto} texto="DESCE PELA COLUNA" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — O TRANCO (PAYOFF: tudo volta junto; T6: recuo do macro do músculo até o Palito inteiro na cama)
// =====================================================================================================================
const O8a: Orb = { c: [-0.2, 0.585, 0.215], r: 0.42, yaw: graus(18), el: graus(26), mm: 40 };
const O8b: Orb = { c: [-0.38, 0.66, 0.02], r: 2.8, yaw: graus(-6), el: graus(16), mm: 28 };
export const cam08 = (f: number): Cam => { const k = kTrans("T6", f); return mixOrb(O8a, { ...O8b }, k); };
export const QUADRIL8: Vec3 = [0.02, 0.62, 0.05];
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f);
  const luz = 0.35 + 0.65 * lin(t, 15.0, 15.0 + 10 / FPS);
  const contrai = tr(t, b.texto, 12), lev = golpe(t, b.tranco, 9 / FPS, 0.4), afunda = golpe(t, b.tranco + 0.05, 8 / FPS, 0.5);
  const vira = sst(t, b.volta, b.volta + 0.42); // o corpo de vidro volta a ser o desenho (troca de opacidade em 25 quadros)
  const abre = tr(t, b.texto2, 14), senta = sua(t, b.senta, b.senta + 0.42), olha = Math.sin(PI * 2 * lin(t, b.senta + 0.25, 17.85));
  const ang = mix(-90, -12, senta) + rotEixo(cam, QUADRIL8, [1, 0, 0]) + 90;
  const pose = mixPose({ ...POSE_LADO, bE: [-14, -6], bD: [14, 6], pE: [-6, -3], pD: [6, 3] }, { ...POSE.sentadoLado, bE: [-40, -10], bD: [50, 20] }, senta);
  const expr = mixExpr(mixExpr({ ...PESADO, palE: 1, palD: 1, arc: 0 }, SUSTO, abre), { ...SUSTO, oxE: 0.7 * olha, oxD: 0.7 * olha }, senta);
  return (<AbsoluteFill>
    <QuartoNoite cam={cam} t={t} lua={mix(0.6, 1, luz)} luz={luz} cama={{ bal: Math.sin((t - b.tranco) * 24) * Math.exp(-(t - b.tranco) * 5) * (t > b.tranco ? 0.8 : 0), covinha: { x: 0.0, z: 0.05, r: 0.5, prof: 0.012 + 0.045 * afunda } }}>
      <CorpoVidro t={t} k="s08" op={1 - vira} sono={0.6} vigia={0.9} tensaoBraco={contrai} tensaoPerna={contrai} brilhoMusc={0.6 * golpe(t, b.texto, 8 / FPS, 0.5)} levanta={lev} afundaBraco={1 - contrai} afundaPerna={1 - contrai} raioBraco={t < b.texto ? 0.85 + 0.15 * lin(t, 15.0, b.texto) : 0} raioPerna={t < b.texto ? 0.85 + 0.15 * lin(t, 15.0, b.texto) : 0} />
    </QuartoNoite>
    <Luz k={luz} />
    {vira > 0.003 ? <PalCama cam={cam} cab={[QUADRIL8[0] - 0.6, QUADRIL8[1] + 0.21, 0.05]} quadril={[QUADRIL8[0], QUADRIL8[1] + 0.06 * lev, QUADRIL8[2]]} rot={ang} expr={expr} pose={pose} t={t} semente={2} sombra={0} op={vira} minAlt={f >= 1030 ? 420 : 0} inteiro={vira > 0.5} maxY={1320} nome="S08" /> : null}
    <Rotulo2 t={t} a={[b.texto, "BRAÇO E PERNA", "coral"]} b={[b.texto2, "NUM TRANCO SÓ", "coral"]} mostra={txt} />
    <></>
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — 7 EM CADA 10 (o prédio de maquete à noite; T7: órbita de 50°, de frente para três quartos, subindo de leve)
// =====================================================================================================================
export const PULAM = [{ i: [1, 6], t: B.s09.j2 }, { i: [3, 8], t: B.s09.j4 }, { i: [0, 5, 9], t: B.s09.j7 }];
export const CALMAS = [2, 4, 7];
const O9a: Orb = { c: [0, 1.5, 0.2], r: 6.6, yaw: graus(2), el: graus(7), mm: 35 };
const O9b: Orb = { c: [0, 1.55, 0.2], r: 6.2, yaw: graus(-48), el: graus(15), mm: 35 };
export const cam09 = (f: number): Cam => { const k = kTrans("T7", f), d = 0.35 * c01((f - QI(9)) / 18); return mixOrb({ ...O9a, r: O9a.r + 0.35 - d }, O9b, k); };
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f), ent = mola(t, b.entra - 0.08, 0.6);
  const pulo = Array(10).fill(0), marca = Array(10).fill(0);
  PULAM.forEach((g) => g.i.forEach((i, j) => { const ti = g.t + 0.07 * j; pulo[i] = golpe(t, ti, 8 / FPS, 0.45); marca[i] = 0.45 * lin(t, ti + 0.1, ti + 0.3) + 0.55 * lin(t, b.texto2, b.texto2 + 10 / FPS); }));
  const resp = (0.5 + 0.5 * Math.sin((2 * PI * f) / 75)) * (0.4 + 0.6 * tr(t, b.calmas, 16));
  const dx = -240 * Math.atan2(cam.pos[0], cam.pos[2]);
  return (<AbsoluteFill>
    <Luzinhas f={f} dx={dx} dy={-120} op={0.8} />
    <CenaB cam={cam} fundo={null} transparente alvo={[0, 1.4, 0]} area={4} chave={0.45} amb={0.75} rim={1.2} corChave="#B9DCF7" hemi={["#8FB2E0", "#141B2C"]} corAmb="#AFC6EA" corRim={CE.lua} near={0.05} far={60}>
      <Cidade t={t} />
      <group scale={[1, 0.92 + 0.08 * ent, 1]}><Predio t={t} pulo={pulo} marca={marca} resp={resp} /></group>
      <mesh geometry={bola(24)} material={acende(matE("luaS09", "#E8F2FF"), 1.2, CE.lua)} position={[-2.4, 4.6, -6]} scale={0.32} />
      <Halo3D p={[-2.4, 4.6, -5.8]} r={1.4} cor={CE.lua} a={0.4} k="luaS09" />
    </CenaB>
    <Rotulo2 t={t} a={[b.texto, "7 EM CADA 10", "mant"]} b={[b.texto2, "JÁ SENTIRAM ISSO", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — CAFÉ E ESTRESSE (o criado-mudo; T8: órbita de 45° da xícara ao celular)
// =====================================================================================================================
export const CM: Vec3 = [-1.45, 0, -0.35];
const O10a: Orb = { c: [CM[0] - 0.1, 0.6, CM[2] + 0.02], r: 1.05, yaw: graus(22), el: graus(24), mm: 50 };
const O10b: Orb = { c: [CM[0] + 0.1, 0.58, CM[2] + 0.03], r: 0.95, yaw: graus(-23), el: graus(30), mm: 50 };
export const cam10 = (f: number): Cam => { const k = kTrans("T8", f), d = 0.08 * c01((f - QI(10)) / 18); return mixOrb({ ...O10a, r: O10a.r + 0.08 - d }, O10b, k); };
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f), ent = mola(t, b.entra - 0.08, 0.6);
  const vapor = 0.25 + 0.75 * tr(t, b.texto, 16), tela = tr(t, b.texto2, 12), notif = [0, 1, 2, 3].map((i) => mola(t, b.notif + 0.11 * i + 0.02 * i * i, 0.45));
  return (<AbsoluteFill>
    <QuartoNoite cam={cam} t={t} lua={0.8} luz={0.85}>
      <group position={CM} scale={[1, 0.95 + 0.05 * ent, 1]}>
        <CriadoMudo p={[0, 0, 0]} />
        <Xicara p={[-0.13, 0.53, 0.03]} s={1.25} t={t} vapor={vapor} />
        <Celular p={[0.13, 0.535, 0.04]} rot={[0, -0.25, 0]} tela={tela} notif={notif} />
      </group>
    </QuartoNoite>
    <Rotulo2 t={t} a={[b.texto, "CAFÉ", "mant"]} b={[b.texto2, "ESTRESSE", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};
export { CamaQ, PESADO, bat, pulso, std, Sinal, TRONCO_A };
