// Cenas S10–S17 do Short "banho quente" (60 fps) + capas. S17 termina com T7: push-in pelo espelho até o rosto do
// quadro 0 — os últimos quadros SÃO a S01 em f − 2610 (o loop emenda sem salto; o quadro 2609 É o quadro 0).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { COR, CenaB, G, Inst, bola, c01, lente, m3, mat, mix, mixCor, orbita, pinta } from "../../kit/banho/base";
import { Escorre, Jato, Vapor } from "../../kit/banho/agua";
import { Box, CHUV, Chuveiro, Mostrador, ParedeAzulejo, REGISTRO, Registro } from "../../kit/banho/box";
import { CORTE, PeleCorte, PeleMacro } from "../../kit/banho/pele";
import { Banheiro, CALEND, Calendario, ESPELHO, Espelho, Pote, Relogio, VOA_D, diaCal } from "../../kit/banho/props";
import { AnelTimer, Aneis, Cadeado, GotaCoral, GotaRosto, Interrog, Mao, Rotulos, Svg, Visto, ent, vis, type Tom } from "./desenho";
import { E4, P_ABRE, P_RELAX, PalMundo, eco, lin, mixPoseB, mola, pulso, sst, sua, tr, useP } from "./comum";
import { ROSTO, S01Cena } from "./cenas";
import { B, DURACAO, FPS, TRANS, bez, kTrans } from "./tempo";

type L = [number, string, Tom, number][];

// =====================================================================================================================
// S10 — dois mostradores de vidro: o do calor (vermelho, vapor) e o outro escondido sob uma tampa com "?"
// =====================================================================================================================
const texHalo = () => pinta("haloT", 256, 256, (g) => { const rg = g.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, "rgba(255,255,255,0.9)"); rg.addColorStop(0.5, "rgba(255,255,255,0.35)"); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); });
const Halo3D: React.FC<{ p: Vec3; r: number; cor: string; a: number }> = ({ p, r, cor, a }) => (
  <mesh position={p} scale={[r, r, 1]} geometry={G("haloG", () => new THREE.PlaneGeometry(2, 2))} material={mat(`halo${p.join()}`, () => new THREE.MeshBasicMaterial({ map: texHalo(), transparent: true, depthWrite: false, color: "#FFFFFF" }))} material-color={cor} material-opacity={a} renderOrder={-1} />
);
const DL: Vec3 = [-0.17, 1.5, -0.56], DR: Vec3 = [0.17, 1.5, -0.56];
export const S10: React.FC = () => {
  const { f, t, u } = useP(10), b = B.s10, cam: Cam = { pos: [0, 1.52, 1.05 - 0.12 * u], alvo: [0, 1.5, -0.56], fov: lente(50) };
  const kE = mola(t, b.entram, 0.55), sE = 0.86 + 0.14 * kE, dx = 0.05 * (1 - kE);
  const corHalo = mixCor(COR.coral, COR.mant, lin(t, b.halo, b.halo + 8 / FPS)), pisca = pulso(t, b.tampa, 0.16) + pulso(t, b.tampa + 0.2, 0.16);
  const tampa = projetar(cam, [DR[0] + dx, DR[1] + 0.02, DR[2] + 0.07]);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 1.5, -0.5]} area={1} near={0.02}>
      <ParedeAzulejo p={[0, 1.5, -0.6]} w={3} h={3} />
      <Halo3D p={[DL[0] - dx, DL[1], -0.595]} r={0.2} cor={corHalo} a={0.55} />
      <Halo3D p={[DR[0] + dx, DR[1], -0.594]} r={0.2} cor={corHalo} a={0.55} />
      <Mostrador p={[DL[0] - dx, DL[1], DL[2]]} r={0.11} escala={sE} agulha={1} anel={0.7} />
      <Mostrador p={[DR[0] + dx, DR[1], DR[2]]} r={0.11} escala={sE} agulha={0.25} vidro={false} />
      <mesh position={[DR[0] + dx, DR[1], DR[2] + 0.035]} scale={[0.135 * sE, 0.135 * sE, 0.07 * sE]} geometry={G("tampaD", () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} rotation={[Math.PI / 2, 0, 0]}
        material={mat("tampaDM", () => new THREE.MeshStandardMaterial({ color: "#8A5A2B", roughness: 0.35, metalness: 0.3, emissive: new THREE.Color(COR.mant), emissiveIntensity: 0 }))} material-emissiveIntensity={0.55 * pisca} castShadow />
      <Vapor f={f} cam={cam} c={[DL[0], 1.75, -0.45]} tam={[0.3, 0.45, 0.1]} n={10} dens={0.9} esc={0.6} />
    </CenaB>
    <Svg>
      <Interrog x={tampa.x} y={tampa.y + 8} s={230 * (1 + 0.08 * pisca)} rot={6} />
      {t >= b.shh ? <Mao de={[1010, 1500]} a={[mix(1060, tampa.x + 230, ent(t, b.shh, 12)), mix(1500, tampa.y + 10, ent(t, b.shh, 12))]} forma="dedo" /> : null}
      {t >= b.cadeado ? <Cadeado x={tampa.x} y={tampa.y + 150} s={120 * (0.85 + 0.15 * mola(t, b.cadeado, 0.5))} k={ent(t, b.cadeado + 0.08, 10)} o={vis(t, b.cadeado, 4)} cor={COR.coral} /> : null}
    </Svg>
    <Rotulos t={t} lista={[[b.texto, "O CALOR NÃO AGE SOZINHO", "escuro", 360]] as L} tam={68} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — PAYOFF: a luz sobe (8 quadros), zoom-punch 1,12→1, Palito E4 longe (≥ 420 px) no jato morno → T4: guindaste +
// órbita 60° até o calendário de parede
// =====================================================================================================================
// T4 (≤ 3 m/s e ≤ 90°/s no pico; ease-in-out smoothstep, o Palito sai do quadro em ~0,5 s): guindaste curto (1,4 m para cima e para a frente) + panorâmica de ~13° + zoom
// (lente de 50 para ~150 mm). O Palito e o calendário dividem o quadro no meio do movimento: sem parede vazia.
const T4_D: Vec3 = [0.42, 0.32, -1.27];
const cam11 = (f: number): Cam => { const u = c01((f - TRANS.T4.a) / (TRANS.T4.b - TRANS.T4.a)), k = u * u * (3 - 2 * u), t = f / FPS; /* ease-in-out suave (pico 1,5× a média) */ const a: Cam = orbita([0, 1.05, 0.05], 4.6, -0.04 * lin(t, 27.38, 28.6), 0.06, lente(50));
  const pos: Vec3 = [a.pos[0] + T4_D[0] * k, a.pos[1] + T4_D[1] * k, a.pos[2] + T4_D[2] * k], dist = Math.hypot(CALEND[0] - pos[0], CALEND[1] - pos[1], CALEND[2] - pos[2]);
  const fovC = (2 * Math.atan(0.485 / Math.hypot(CALEND[0] - a.pos[0] - T4_D[0], CALEND[1] - a.pos[1] - T4_D[1], CALEND[2] - a.pos[2] - T4_D[2])) * 180) / Math.PI;
  void dist; return { pos, alvo: m3(a.alvo, CALEND, k), fov: Math.exp(mix(Math.log(a.fov!), Math.log(fovC), k)) }; };
const VISTO11: Vec3 = [-1.05, 1.45, -0.45];
export const S11: React.FC = () => {
  const { f, t } = useP(11), b = B.s11, cam = cam11(f), luz = lin(f, 1643, 1651), punch = 1 + 0.12 * (1 - c01((f - 1643) / 12));
  const pose = mixPoseB(P_RELAX, P_ABRE, tr(t, b.bracos, 16)), joinha = t >= b.joinha;
  const foco = sua(t, b.calendario, b.calendario + 0.3), vi = projetar(cam, VISTO11);
  return (<AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: "540px 960px" }}>
    <CenaB cam={cam} alvo={[0.3, 1.2, 0]} area={2.4} near={0.05} chave={mix(0.55, 1.2, luz)} amb={mix(0.7, 1.15, luz)} rim={mix(0.6, 1.2, luz)}>
      <Box cam={cam} fora />
      <Banheiro />
      <Chuveiro quente={0} />
      <Registro agulha={0.22} />
      <Calendario />
      <Relogio giro={0.3} />
      <pointLight position={[CALEND[0], CALEND[1] + 0.2, CALEND[2] + 0.5]} intensity={1.4 * foco} distance={1.6} decay={1} color="#FFE7A8" />
      <Jato f={f} cab={CHUV.cab} dir={CHUV.dir} quente={0} obst={{ c: [0, 1.36, 0.05], r: 0.34 }} />
    </CenaB>
    <PalMundo cam={cam} t={t} expr={E4} pose={joinha ? { ...pose, bD: [150, 170] } : pose} forma={joinha ? { D: "joinha" } : undefined} pele={0} minAlt={f < TRANS.T4.a ? 420 : 0} nome="S11" semente={7}
      filhos={(x, y, D) => <Aneis x={x} y={y - 1.2 * D} r={0.8 * D} k={lin(t, b.volta, b.volta + 0.7)} />} />
    <Svg><Visto x={vi.x} y={vi.y} s={420 * (0.85 + 0.15 * mola(t, b.visto, 0.5))} k={t < b.visto ? 0 : ent(t, b.visto, 8)} /></Svg>
    <Rotulos t={t} lista={[[b.texto, "BOA NOTÍCIA", "menta", 330]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — o calendário 3D de perto: dia 1 (gota quente + visto), dia 2 bem longe, uma gotinha
// =====================================================================================================================
export const S12: React.FC = () => {
  const { t, u } = useP(12), b = B.s12, cam: Cam = { pos: [CALEND[0] + 0.02 - 0.04 * u, CALEND[1] + 0.02, CALEND[2] + 1.02 - 0.06 * u], alvo: CALEND, fov: lente(50) };
  const esc = 0.95 + 0.05 * mola(t, b.entra, 0.55), d1 = projetar(cam, diaCal(1, 1, CALEND, esc)), d2 = projetar(cam, diaCal(3, 5, CALEND, esc));
  const gq = lin(t, b.gotinha, b.gotinha + 0.35), gp = projetar(cam, [CALEND[0] + 0.21, CALEND[1] + 0.1 - 0.5 * gq * gq, CALEND[2] + 0.03]);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={CALEND} area={0.8} near={0.02}>
      <Banheiro />
      <Calendario escala={esc} />
      <Relogio giro={0.3} />
    </CenaB>
    <Svg>
      <GotaCoral x={d1.x - 10} y={d1.y - 8} s={46} k={t < b.dia1 ? 0 : ent(t, b.dia1, 8)} />
      <Visto x={d1.x + 20} y={d1.y + 26} s={70} k={t < b.dia1 + 0.12 ? 0 : ent(t, b.dia1 + 0.12, 8)} />
      <GotaCoral x={d2.x - 10} y={d2.y - 8} s={46} k={t < b.dia2 ? 0 : ent(t, b.dia2, 8)} />
      <Visto x={d2.x + 20} y={d2.y + 26} s={70} k={t < b.dia2 + 0.12 ? 0 : ent(t, b.dia2 + 0.12, 8)} />
      {t >= b.gotinha && gq < 1 ? <GotaRosto x={gp.x} y={gp.y} s={30} o={1 - lin(t, b.gotinha + 0.25, b.gotinha + 0.35)} /> : null}
    </Svg>
    <Rotulos t={t} lista={[[b.texto, "DE VEZ EM QUANDO", "menta", 330]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — 7 folhas viram (uma a cada 0,15 s), relógio gira → T5: dolly pelo vapor até o espelho que embaça (fica branco)
// =====================================================================================================================
const cam13 = (f: number): Cam => { const k = kTrans("T5", f), t = f / FPS;
  // dolly puro (sem girar): recua para fora do box (z 1,45), anda para a esquerda pela frente do box e entra no espelho
  const x0 = CALEND[0] - 0.02 * lin(t, 32.1, 33.6), z0 = CALEND[2] + 1.3, x1 = ESPELHO[0] - 0.26, z1 = ESPELHO[2] + 0.42; // termina com a moldura e a parede à esquerda: o quadro nunca fica todo branco
  const kx = sst(k, 0.12, 0.74), zFora = sst(k, 0, 0.32), zDentro = sst(k, 0.62, 1);
  const x = mix(x0, x1, kx), z = mix(mix(z0, 1.45, zFora), z1, zDentro), y = mix(1.93, ESPELHO[1] + 0.02, sst(k, 0.3, 0.9));
  return { pos: [x, y, z], alvo: [x, y, z - 1], fov: lente(50) }; };
export const S13: React.FC = () => {
  const { f, t } = useP(13), b = B.s13, cam = cam13(f);
  const vira = c01((t - b.folhas) / 0.15), viraT = Math.min(7 + VOA_D, Math.max(0, (t - b.folhas) / 0.15)); // cada folha leva VOA_D × 0,15 s = 0,6 s (se sobrepõem)
  const giro = t < b.relogio ? 0.3 : 0.3 + (t - b.relogio) * 9;
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 1.6, -0.5]} area={2} near={0.01}>
      <Banheiro />
      <Box cam={cam} laterais={false} />
      <Chuveiro quente={1} />
      <Calendario vira={viraT + 0 * vira} marca="quente" voa />
      <Relogio giro={giro} />
      <Espelho embaca={sua(t, b.embaca - 0.9, b.embaca + 0.45)} suave />
      <Escorre t={t} o={[ESPELHO[0] - 0.3, ESPELHO[1] + 0.38, ESPELHO[2] + 0.021]} u={[1, 0, 0]} d={[0, -1, 0]} n={[0, 0, 1]} w={0.6} h={0.75} q={12} r={0.006} a={lin(t, b.embaca + 0.1, b.embaca + 0.3)} semente={4} />
      <Vapor f={f} cam={cam} c={[0, 1.65, -0.1]} tam={[2.8, 1.4, 0.9]} n={30} dens={0.55 + 0.45 * lin(t, b.t5, b.t5 + 0.5)} esc={0.8} />
    </CenaB>
    <Rotulos t={t} lista={[[b.texto, "BEM QUENTE", "coral", 330], [b.relogio, "DEMORADO", "claro", 330], [b.texto2, "TODO DIA", "coral", 330]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — o mostrador do registro de perto: agulha desce do vermelho ao morno, o vapor some, o jato fica claro, timer menta
// =====================================================================================================================
const cam14 = (u: number): Cam => ({ pos: [REGISTRO[0] - 0.24 + 0.02 * u, REGISTRO[1] + 0.06, REGISTRO[2] + 0.5 - 0.05 * u], alvo: [REGISTRO[0] - 0.01, REGISTRO[1] + 0.0, REGISTRO[2]], fov: lente(42) });
export const S14: React.FC = () => {
  const { f, t, u } = useP(14), b = B.s14, cam = cam14(u), ag = 1 - 0.78 * (t < b.agulha ? 0 : mola(t, b.agulha, 0.8)), claro = sua(t, b.claro, b.claro + 0.5);
  const c = projetar(cam, [REGISTRO[0], REGISTRO[1], REGISTRO[2] + 0.02]), rr = 0.085 * c.ppu;
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={REGISTRO} area={0.9} near={0.02}>
      <Box cam={cam} />
      <Registro agulha={ag} anel={0.8 * (1 - lin(t, b.agulha, b.agulha + 0.5))} giro={-1.2 * (1 - ag)} />
      <Chuveiro quente={1 - claro} />
      <Jato f={f} cab={CHUV.cab} dir={CHUV.dir} quente={1 - claro} escFio={0.5} herois={40} />
      <Vapor f={f} cam={cam} c={[0.05, 1.45, -0.2]} tam={[1.0, 1.1, 0.7]} n={24} dens={0.9 * (1 - claro)} />
    </CenaB>
    <Svg><AnelTimer x={c.x} y={c.y} r={rr} k={(1 / 3) * sua(t, b.timer, b.timer + 0.4)} o={vis(t, b.timer, 4)} /></Svg>
    <Rotulos t={t} lista={[[b.texto, "ÁGUA MORNA", "menta", 320], [b.texto2, "BANHO CURTO", "menta", 320]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S15 — o braço sai do jato com gotas → T6: dolly lateral até o pote; a tampa abre, o dedo passa o creme, a pele acalma
// =====================================================================================================================
const POTE15: Vec3 = [0.66, 0.93, 0.02];
const cam15 = (f: number): Cam => { const k = kTrans("T6", f); const x = mix(0.12, 0.47, k); return { pos: [x, 1.12, 0.62], alvo: [x, 1.0, 0], fov: lente(50) }; };
export const S15: React.FC = () => {
  const { f, t } = useP(15), b = B.s15, cam = cam15(f), sai = sua(t, b.sai, b.sai + 0.6), bx = mix(-0.07, 0.2, sai);
  const tampa = t < b.tampa ? 0 : mola(t, b.tampa, 0.8), cal = sua(t, b.saudavel, b.saudavel + 0.4);
  const pc = projetar(cam, [POTE15[0], POTE15[1] + 0.08, POTE15[2]]), pb = projetar(cam, [bx + 0.15, 1.05, 0.04]);
  const dk = lin(t, b.dedo - 0.25, b.dedo), dk2 = lin(t, b.dedo, b.dedo + 0.35), dedo: [number, number] = dk2 > 0 ? [mix(pc.x, pb.x, dk2), mix(pc.y, pb.y, dk2)] : [mix(1150, pc.x, dk), mix(1700, pc.y, dk)];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0.35, 1, 0]} area={0.8} near={0.02}>
      <ParedeAzulejo p={[0.3, 1.2, -0.6]} w={3} h={2.4} />
      <mesh position={[POTE15[0], POTE15[1] - 0.02, POTE15[2]]} geometry={G("prat15", () => new THREE.BoxGeometry(0.34, 0.04, 0.3))} material={mat("prat15M", () => new THREE.MeshStandardMaterial({ color: "#6E5038", roughness: 0.5 }))} receiveShadow castShadow />
      <PeleMacro p={[bx, 1.05, 0]} rot={[0, 0, Math.PI / 2]} rosa={1 - cal} creme={cal} comp={0.5} />
      <Escorre t={t} o={[bx - 0.2, 1.09, 0.041]} u={[1, 0, 0]} d={[0, -1, 0]} n={[0, 0, 1]} w={0.4} h={0.08} q={12} r={0.0035} semente={6} a={1 - lin(t, b.dedo, b.saudavel + 0.3)} />
      <Jato f={f} cab={[-0.16, 1.62, 0.0]} dir={[0, -1, 0.04]} quente={0.15} n={900} abre={1.4} chao={0} obst={{ c: [mix(-0.16, -0.16, 0), 1.05, 0], r: 0.044 * (1 - sai) + 0.001 }} />
      <Pote p={POTE15} tampa={tampa} mergulho={dk2} />
    </CenaB>
    <Svg>
      {dk2 > 0 ? <path d={`M ${pb.x - 260 * dk2} ${pb.y + 6} L ${pb.x} ${pb.y}`} stroke={COR.mant} strokeWidth={22} strokeLinecap="round" opacity={0.9 * (1 - lin(t, b.saudavel, b.saudavel + 0.4))} /> : null}
      {dk > 0 ? <Mao de={[1180, 1750]} a={dedo} forma="dedo" /> : null}
    </Svg>
    <Rotulos t={t} lista={[[b.texto, "HIDRATANTE", "menta", 330]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S16 — o corte com gotas: o creme desce como lâmina dourada e sela; visto + cadeado menta
// =====================================================================================================================
export const S16: React.FC = () => {
  const { f, t, u } = useP(16), b = B.s16, cam = orbita([0.0, 0.62, 0.2], 3.1, -0.3 + 0.1 * u, 0.24, lente(50));
  const yTop = CORTE.h1 + CORTE.h2 + CORTE.h3, s = projetar(cam, [0.1, yTop + 0.35, CORTE.d / 2]), gotas = ent(t, b.aparece, 10);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.6, 0]} area={1.6} near={0.05} fundo="#24180F">
      <ParedeAzulejo p={[0, 0.8, -1.6]} w={8} h={5} />
      <PeleCorte f={f} t={t} creme={sua(t, b.creme, b.creme + 0.4)} />
      <Inst g={bola(18)} m={mat("gotaTopo", () => new THREE.MeshPhysicalMaterial({ color: COR.ceu, roughness: 0.05, clearcoat: 1 }))} n={9} f={(i, o) => { const x = -0.65 + i * 0.16, z = -0.15 + 0.3 * ((i * 0.61) % 1), r = 0.03 * gotas * (0.8 + 0.4 * ((i * 0.37) % 1)); o.position.set(x, yTop + 0.03 + r * 0.6, z); o.scale.set(r, r * 0.8, r); }} />
    </CenaB>
    <Svg>
      <Visto x={s.x - 90} y={s.y} s={170} k={t < b.selo ? 0 : ent(t, b.selo, 8)} />
      {t >= b.selo ? <Cadeado x={s.x + 110} y={s.y + 20} s={120 * (0.85 + 0.15 * mola(t, b.selo + 0.1, 0.5))} k={ent(t, b.selo + 0.18, 10)} o={vis(t, b.selo + 0.08, 4)} /> : null}
    </Svg>
    <Rotulos t={t} lista={[[b.texto, "PELE ÚMIDA", "menta", 340]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S17 — espelho branco + gotas; a mão limpa um círculo; o reflexo (Palito de olhos fechados, vermelho); T7: push-in pelo
// espelho até o rosto do quadro 0 (o conteúdo do círculo É a S01 em f − 2609: o último quadro é idêntico ao quadro 0)
// =====================================================================================================================
const CAM17: Cam = { pos: [ESPELHO[0], ESPELHO[1] + 0.01, ESPELHO[2] + 1.05], alvo: [ESPELHO[0], ESPELHO[1] + 0.01, ESPELHO[2]], fov: lente(50) };
const LIMPA_MAX = 0.75, F_CONV = 2607;
export const S17: React.FC = () => {
  const { f, t } = useP(17), b = B.s17;
  if (f >= F_CONV) return <S01Cena f={f - (DURACAO - 1)} />;
  const limpa = LIMPA_MAX * sua(t, b.limpa, b.limpa + 0.35), cc = projetar(CAM17, [ESPELHO[0], ESPELHO[1] + 0.023, ESPELHO[2] + 0.02]), R0 = 0.326 * limpa * 0.62 * cc.ppu;
  const e = f < TRANS.T7.a ? 0 : bez(0.45, 0, 0.15, 1, c01((f - TRANS.T7.a) / (F_CONV - TRANS.T7.a)));
  const s0 = (R0 * 2 * 0.86) / ROSTO.D, s = Math.pow(Math.max(s0, 0.05), 1 - e), Z = s / Math.max(s0, 0.05);
  const C = [mix(cc.x, ROSTO.x, e), mix(cc.y, ROSTO.y, e)], R = R0 * Z * (1 + 1.6 * e * e);
  const ref = lin(t, b.reflexo, b.reflexo + 10 / FPS);
  const ang = 2 * Math.PI * lin(t, b.limpa, b.limpa + 0.4), hx = cc.x + Math.cos(ang - 1.2) * R0 * 0.75, hy = cc.y + Math.sin(ang - 1.2) * R0 * 0.75;
  return (<AbsoluteFill>
    <AbsoluteFill style={{ transform: `translate(${C[0] - cc.x}px, ${C[1] - cc.y}px) scale(${Z})`, transformOrigin: `${cc.x}px ${cc.y}px` }}>
      <CenaB cam={CAM17} alvo={ESPELHO} area={1} near={0.05}>
        <Banheiro />
        <Espelho embaca={1} limpa={limpa} />
        <Escorre t={t} o={[ESPELHO[0] - 0.3, ESPELHO[1] + 0.38, ESPELHO[2] + 0.021]} u={[1, 0, 0]} d={[0, -1, 0]} n={[0, 0, 1]} w={0.6} h={0.75} q={14} r={0.0065} semente={4} />
        <Escorre t={t} o={[ESPELHO[0] - 0.3, ESPELHO[1] + 0.38, ESPELHO[2] + 0.021]} u={[1, 0, 0]} d={[0, -1, 0]} n={[0, 0, 1]} w={0.6} h={0.75} q={8} r={0.006} semente={11} vel={1.3} a={lin(t, b.gotas, b.gotas + 0.1)} />
      </CenaB>
      {t >= b.limpa && t < b.limpa + 0.5 ? <Svg><Mao de={[hx + 420, hy + 760]} a={[hx, hy]} forma="palma" bola={40} traco={22} /></Svg> : null}
    </AbsoluteFill>
    {ref > 0.001 ? (
      <AbsoluteFill style={{ clipPath: `circle(${R}px at ${C[0]}px ${C[1]}px)`, opacity: ref }}>
        <AbsoluteFill style={{ transform: `translate(${C[0] - ROSTO.x}px, ${C[1] - ROSTO.y}px) scale(${s})`, transformOrigin: `${ROSTO.x}px ${ROSTO.y}px` }}>
          <S01Cena f={f - (DURACAO - 1)} />
        </AbsoluteFill>
      </AbsoluteFill>) : null}
  </AbsoluteFill>);
};

// =====================================================================================================================
// capas
// =====================================================================================================================
export const Capa2Cena: React.FC = () => {
  const cam = orbita([0.05, 0.75, 0.2], 3.0, 0.32, 0.2, lente(50)), f = 30, t = 13.95;
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.7, 0]} area={1.8} near={0.05} fundo="#24180F">
      <ParedeAzulejo p={[0, 0.8, -1.6]} w={8} h={5} />
      <PeleCorte f={f} t={t} falhas={1} sobe={0.62} oleo={0.55} />
      <Jato f={f} cab={[0.1, 2.5, 0.2]} dir={[0, -1, 0.05]} n={1400} vel={1.8} abre={4.5} quente={1} chao={CORTE.h1 + CORTE.h2 + CORTE.h3 + 0.02} />
      <Vapor f={f} cam={cam} c={[0, 1.4, 0.1]} tam={[1.6, 1.2, 0.8]} n={20} dens={0.8} />
    </CenaB>
  </AbsoluteFill>);
};
export const Capa3Cena: React.FC = () => {
  const cam: Cam = { pos: [0, 1.5, 0.98], alvo: [0, 1.48, -0.56], fov: lente(50) };
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 1.5, -0.5]} area={1} near={0.02}>
      <ParedeAzulejo p={[0, 1.5, -0.6]} w={3} h={3} />
      <Halo3D p={[DL[0], DL[1], -0.595]} r={0.2} cor={COR.coral} a={0.6} />
      <Halo3D p={[DR[0], DR[1], -0.594]} r={0.2} cor={COR.menta} a={0.5} />
      <Mostrador p={DL} r={0.11} agulha={1} anel={0.8} />
      <Mostrador p={DR} r={0.11} agulha={0.2} anel={0.8} corAnel={COR.menta} />
      <Vapor f={40} cam={cam} c={[DL[0], 1.72, -0.45]} tam={[0.32, 0.5, 0.1]} n={12} dens={1} esc={0.6} />
    </CenaB>
  </AbsoluteFill>);
};
export { PeleMacro, GotaRosto, eco };
export const CAMS_TRANS2 = { T4: cam11, T5: cam13, T6: cam15 };
