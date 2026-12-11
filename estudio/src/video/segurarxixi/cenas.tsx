// Cenas S01–S11 do Short "segurar o xixi" (60 fps) + o ROSTO do loop (S01 e o fim da S21 são a mesma cena: o fim da S21
// mostra o rosto em τ = f − 2879, então o último quadro é o quadro 0). O 3D é Three.js do kit xixi; o Palito é recorte 2D.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, c01, hash, lente, m3, mix, mixCam, orbita } from "../../kit/banho/base";
import { Microbios, type Micro } from "../../kit/unha/base";
import { BX, Bexiga, CX, GotasAmbar, PER, Palco, Y_FUNDO, onda, perfil, yNivel, type Gota } from "../../kit/xixi/base";
import { Bloco, COPO, Cerebro, CopoMedidor, Elastico, Escala, FIBRA, Fibras, FioLuz, Martelo, Pelve, RACHAS, Rim, Tubo } from "../../kit/xixi/props";
import { Estrada } from "../../kit/xixi/mundo";
import { GotaRosto, Rotulos, Svg, Visto, type Tom } from "./desenho";
import { DW, E1, E1X, APRESSADO, PalMundo, cabecaDe, lin, mixE, mola, poseCruzado, posePasso, pulso, quique, sst, sua, tr, tremor, useP } from "./comum";
import { B, DURACAO, FPS, bezTrans, deriva, kTrans } from "./tempo";

type L = [number, string, Tom, number][];
const PI = Math.PI;
/** câmera olhando de `pos` para `alvo` com lente de `mm` */
export const camMM = (pos: Vec3, alvo: Vec3, mm: number, rol = 0): Cam => ({ pos, alvo, fov: lente(mm), rolagem: rol });
const PER_A = PER.p96, PER_B = PER.p48;
/** balanço da superfície do líquido (função fechada, períodos 1,6 s e 0,8 s) */
const balanco = (t: number, a = 1, f = 0): [number, number] => [a * (0.035 * onda(t, PER_A, f) + 0.012 * onda(t, PER_B, f + 1)), a * 0.022 * onda(t, PER_A, f + 2.1)];

// =====================================================================================================================
// O ROSTO (S01 e fim da S21): close extremo do Palito em E1 APERTADO na beira da estrada (fundo desfocado: céu quente,
// morros e postes de luz manteiga); a bexiga de vidro desfocada na frente da lente, embaixo à direita
// =====================================================================================================================
export const PE_C: Vec3 = [0.4, 0, -0.2], PE_A: Vec3 = [0.4, 0, -1.0];
const CAB_C = cabecaDe(PE_C);
const DC = 1.3235, DY = 40 / (960 / (DC * Math.tan((17.5 * PI) / 180)));
/** câmera do close: a cabeça (D = 0,5 m) projeta com 1150 px, centro em (540, 1000) */
export const CAMC: Cam = { pos: [CAB_C[0], CAB_C[1] + DY, CAB_C[2] + DC], alvo: [CAB_C[0], CAB_C[1] + DY, CAB_C[2]], fov: 35 };
/** câmera do plano aberto do começo da S21 */
export const CAMW: Cam = { pos: [0.55, 1.28, 2.62], alvo: [0.42, 0.92, -1.0], fov: lente(35) };
/** quadro em que o push-in (T6) chega no close */
export const F_CONV = 2868;
const DIR_W = (() => { const d = CAMC.pos.map((v, i) => v - CAMW.pos[i]) as Vec3, L = Math.hypot(...d); return { d: d.map((v) => v / L) as Vec3, L }; })();
/** deriva inicial (0,9 m/s de 46,00 a 46,40, caindo a zero até 46,70) + T6 com a curva pedida até F_CONV */
const DRIFT21 = (t: number) => deriva(t, 46.0, 46.4, 46.7, 0.9);
export const camRosto = (f: number): Cam => {
  const t = f / FPS, d0 = DRIFT21(48), dd = DRIFT21(t) + (DIR_W.L - d0) * kTrans("T6", f, F_CONV), k = c01(dd / DIR_W.L);
  return { pos: [CAMW.pos[0] + DIR_W.d[0] * dd, CAMW.pos[1] + DIR_W.d[1] * dd, CAMW.pos[2] + DIR_W.d[2] * dd], alvo: m3(CAMW.alvo, CAMC.alvo, Math.pow(k, 0.8)), fov: mix(CAMW.fov!, CAMC.fov!, k) };
};
/** a bexiga desfocada na frente da lente (camada própria, canvas transparente) */
const BexigaLente: React.FC<{ t: number; tau: number; entra: number }> = ({ t, tau, entra }) => {
  const cam: Cam = { pos: [0, 0, 0], alvo: [0, 0, -1], fov: 40 }, b = B.s01;
  const sobe = sst(tau, b.sobe, b.sobe + 0.45), estica = 0.25 + 0.5 * sst(tau, b.sobe, b.sobe + 0.5) - 0.2 * sst(tau, 1.0, 1.6);
  const tm = 0.006 * tremor(tau, b.treme, 0.45, 3), nivel = 0.8 + 0.06 * sobe;
  const faixa = tau >= b.sobe ? mix(-0.16, 0.16, lin(tau, b.sobe, b.sobe + 0.5)) : -9, br = tau >= b.sobe ? 0.9 * Math.sin(PI * lin(tau, b.sobe, b.sobe + 0.5)) : 0;
  const yL = yNivel(nivel), pg = lin(tau, b.treme + 0.05, b.treme + 0.5), gota: Gota | null = pg > 0 && pg < 1 ? { p: [0.02, yL + 0.05 * Math.sin(PI * pg) * 1.4, 0.03], r: 0.012, alonga: 1.2, s: Math.sin(PI * pg) ** 0.4 } : null;
  return (<AbsoluteFill style={{ filter: "blur(7px)", transform: `translateY(${(1 - entra) * 520}px)` }}>
    <CenaB cam={cam} transparente alvo={[0, -0.1, -0.45]} area={0.3} chave={1.05} amb={0.9} near={0.05}>
      <group position={[0.05, -0.182, -0.6]} rotation={[0.12, -0.35, -0.12]}>
        <Bexiga s={0.42} nivel={nivel} t={t} incl={balanco(t, 1.2)} ondas={0.0016} estica={estica} treme={tm} brilho={br} faixa={faixa} transmissivo={false} interna={false} chave="lente">
          <GotasAmbar n={1} g={() => gota} chave="lente" />
        </Bexiga>
      </group>
    </CenaB>
  </AbsoluteFill>);
};
/** a cena do rosto no quadro f do vídeo (S01: f = 0…101; S21: o push-in e, nos últimos quadros, τ = f − 2879) */
export const RostoCena: React.FC<{ f: number }> = ({ f }) => {
  const s21 = f > 200, tau = s21 ? f - (DURACAO - 1) : f, t = tau / FPS, tg = f / FPS, b = B.s01, c = B.s21;
  const cam = s21 ? camRosto(f) : CAMC, e = s21 ? c01((DRIFT21(tg) + (DIR_W.L - DRIFT21(48)) * kTrans("T6", f, F_CONV)) / DIR_W.L) : 1;
  // expressão: S01 = E1 → E1X (0,75 s); S21 = andando (tenso, de frente) → E1 em 47,40 s
  const ANDA = { ...APRESSADO, perf: 0, oxE: 0, oxD: 0 };
  const expr = s21 ? mixE(ANDA, E1, tr(tg, c.rosto, 16)) : mixE(E1, E1X, tr(t, b.arregala, 12));
  // o Palito na S21 vem andando de PE_A até PE_C (46,05 → 46,85) e para com as pernas cruzadas
  const ka = s21 ? sua(tg, c.anda - 0.05, c.anda + 0.8) : 1, pe = m3(PE_A, PE_C, ka), andando = s21 && tg < c.anda + 0.8;
  const bal = 0.3 * Math.sin((2 * PI * t) / 1.6), pose = andando ? posePasso(tg, 0.55 * (1 - sst(tg, c.anda + 0.6, c.anda + 0.82))) : poseCruzado(bal);
  const pose2 = andando ? { ...pose, tr: 0, cab: 0, pE: [pose.pE[0] * 0.4, pose.pE[1] * 0.4] as [number, number], pD: [pose.pD[0] * 0.4, pose.pD[1] * 0.4] as [number, number] } : pose;
  const sv = s21 ? tr(tg, c.rosto, 16) : 1, blur = 14 * Math.pow(e, 1.5);
  const push = s21 ? 1 : 1 + 0.06 * c01(tau / 101), entraB = s21 ? mola(tg, c.bexiga - 0.12, 0.6) : 1;
  return (<AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "540px 1000px" }}>
    <AbsoluteFill style={{ filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
      <CenaB cam={cam} alvo={[0.4, 0.8, -1]} area={3} chave={0.75} amb={0.7} rim={0.8} near={0.05} far={120} nevoa={[6, 60]} fundo="#2A1A10">
        <Estrada t={tg} />
      </CenaB>
    </AbsoluteFill>
    <PalMundo cam={cam} pe={pe} expr={expr} pose={pose2} t={t} semente={2} sombra={!s21 || e < 0.9} tufoMolhado={1} tufoPorCima dy={andando ? quique(tg, 0.6) : 0} filhos={(x, y, D) => {
      const k = D / 1150, gA = y - 0.36 * D + (0.05 + 0.02 * t) * D, gB = y - 0.3 * D + (0.08 + 0.016 * t) * D;
      const gC = !s21 && t >= b.gota ? y - 0.4 * D + 0.5 * D * Math.min(1, (t - b.gota) / 0.55) ** 1.6 : null;
      return (<>
        {sv > 0.01 ? <><GotaRosto x={x - 0.33 * D} y={gA} s={36 * k * sv} rastro={60 * k} /><GotaRosto x={x + 0.36 * D} y={gB} s={32 * k * sv} rastro={50 * k} /></> : null}
        {gC !== null ? <GotaRosto x={x + 0.3 * D} y={gC} s={34 * k * tr(t, b.gota, 10)} rastro={Math.min(170 * k, gC - (y - 0.4 * D))} /> : null}
      </>);
    }} />
    {entraB > 0.001 ? <BexigaLente t={t} tau={tau} entra={entraB} /> : null}
  </AbsoluteFill>);
};
export const S01: React.FC = () => { const { f } = useP(1); return <RostoCena f={f} />; };

// =====================================================================================================================
// S02 — a bexiga de vidro pendurada no palco (50 mm) → T1: órbita de 70° (16° de deriva lenta antes + 54° com a curva
// pedida, que é o máximo em 1,9 s a 90°/s) e mergulho através da parede: o mar âmbar por dentro
// =====================================================================================================================
const C02: Vec3 = [0, 0.75, 0], S02E = 1.6, N02 = 0.55;
const YIN = C02[1] + (yNivel(N02) + 0.045) * S02E;
const ANG02 = (t: number) => (deriva(t, 1.7, 2.3, 2.7, (24 * PI) / 180) + ((50.8 * PI) / 180) * bezTrans(c01((t - 2.3) / 1.9)));
export const cam02 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T1", f), kc = bezTrans((216 - 138) / (252 - 138));
  const yaw = -0.35 + ANG02(t), dist = k < kc ? mix(1.3, 0.215 * S02E * 0.92, k / kc) : mix(0.215 * S02E * 0.92, 0.03, (k - kc) / (1 - kc));
  const el = k < 0.45 ? mix(0.08, -0.05, sst(k, 0, 0.45)) : mix(-0.05, 0.05, sst(k, 0.45, 1));
  const centro: Vec3 = [C02[0], mix(C02[1], YIN, sst(k, 0.25, 1)), C02[2]];
  const c = orbita(centro, dist, yaw, el, lente(50));
  const fwd: Vec3 = [-Math.sin(yaw), -0.42, -Math.cos(yaw)], alvo = m3(C02, [c.pos[0] + fwd[0] * 0.2, c.pos[1] + fwd[1] * 0.2, c.pos[2] + fwd[2] * 0.2], sst(k, 0.55, 1));
  const fl = 0.004 * lin(t, 4.1, 4.3);
  return { ...c, alvo, pos: [c.pos[0] + fl * onda(t, PER.p160), c.pos[1] + 0.6 * fl * onda(t, PER.p240, 1), c.pos[2]], fov: mix(lente(50), lente(24), sst(k, 0.6, 1)) };
};
export const S02: React.FC = () => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f), k = kTrans("T1", f);
  const entra = mola(t, b.entra - 0.22, 0.6), dy = -0.12 * (1 - entra);
  const varre = mix(-0.5, 0.5, sua(t, b.entra - 0.1, b.entra + 0.6));
  const agita = 1 + 1.6 * pulso(t, b.balanca - 0.1, 0.8) - 0.7 * sst(t, b.calma, b.calma + 0.4);
  const lista: L = [[b.texto, "AQUI DENTRO", "ambar", 330], [b.atravessa, "ATÉ MEIO LITRO", "ambar", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={C02} area={1.2} chave={1.0} amb={0.75} rim={0.9} near={0.004} far={30} nevoa={[3, 12]}>
      <Palco raio={3.2} alvo={[0, 0, 0]} />
      <group position={[0, dy, 0]}>
        <Bexiga p={C02} s={S02E} nivel={N02} t={t} incl={balanco(t, agita)} ondas={0.0012 * agita} brilho={0.5 * Math.sin(PI * lin(t, b.entra - 0.1, b.entra + 0.6))} faixa={mix(-0.16, 0.16, lin(t, b.entra - 0.1, b.entra + 0.6))} chave="s02" />
        <mesh position={[C02[0], C02[1] + 0.27 * S02E + 0.6, C02[2] - 0.04]}><cylinderGeometry args={[0.004, 0.004, 1.2, 8]} /><meshStandardMaterial color="#4A3A30" /></mesh>
      </group>
      <pointLight position={[varre, 1.3, 0.6]} color="#FFE7A8" intensity={1.2 * (1 - k)} distance={3} decay={2} />
      <pointLight position={[0, YIN + 0.05, 0]} color="#FFD27A" intensity={0.25 * c01(k * 1.5)} distance={0.6} decay={2} />
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — bancada: a bexiga e o COPO MEDIDOR; um fio âmbar passa da bexiga para o copo até 500 ml; dolly lento → direita
// =====================================================================================================================
const BANC = ({ cor = "#4A3121" }: { cor?: string }) => (<group>
  <mesh position={[0, -0.02, 0]} receiveShadow castShadow><boxGeometry args={[2.4, 0.04, 1.2]} /><meshStandardMaterial color={cor} roughness={0.55} /></mesh>
</group>);
const BEX03: Vec3 = [-0.17, 0.33, 0], COPO03: Vec3 = [0.12, 0, 0.02];
export const S03: React.FC = () => {
  const { t } = useP(3), b = B.s03;
  const entraC = mola(t, b.copo - 0.25, 0.6), xC = 0.28 * (1 - entraC);
  const marcas = [0, 1, 2, 3, 4].map((i) => tr(t, b.copo + 0.1 + (i * 4) / 60, 10));
  const enche = sst(t, b.enche, b.enche + 0.6) + 0.04 * (mola(t, b.enche + 0.45, 0.5, 0.5) - 1) * lin(t, b.enche + 0.45, b.enche + 0.5), nivelB = 0.78 - 0.5 * sst(t, b.enche, b.enche + 0.6);
  const fio = c01(Math.min(lin(t, b.enche - 0.05, b.enche + 0.08), 1 - lin(t, b.enche + 0.6, b.enche + 0.75)));
  const bolha = t >= b.bolha ? (t - b.bolha) / 0.5 : -1;
  const av = sua(t, b.avanca, b.avanca + 0.5);
  const cam = camMM([mix(-0.08, -0.02, lin(t, 4.3, 6.9)), 0.3 - 0.01 * av, 1.28 - 0.1 * av], [mix(-0.06, -0.02, lin(t, 4.3, 6.9)), 0.2, 0], 50);
  // o fio: parábola da ponta do tubo de saída (bexiga inclinada) até a boca do copo
  const sai: Vec3 = [BEX03[0] + 0.075, BEX03[1] - 0.205, 0], cai: Vec3 = [COPO03[0] - xC, COPO03[1] + COPO.h + 0.01, COPO03[2]];
  const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...sai), new THREE.Vector3(sai[0] + 0.12, sai[1] + 0.03, 0.01), new THREE.Vector3(cai[0] - 0.01, cai[1] - 0.04, cai[2]));
  const lista: L = [[b.texto, "ATÉ MEIO LITRO", "ambar", 330], [b.avanca, "500 ML OU MAIS", "ambar", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.15, 0]} area={0.8} chave={1.0} amb={0.75} nevoa={[2, 8]}>
      <Palco raio={2.4} alvo={[0, 0, 0]} chao={false} />
      <BANC />
      <mesh position={[BEX03[0] - 0.02, 0.06, -0.06]} castShadow><cylinderGeometry args={[0.012, 0.03, 0.12, 16]} /><meshStandardMaterial color="#5B3B26" /></mesh>
      <Bexiga p={BEX03} s={0.92} rot={[0, 0, 0.42]} nivel={nivelB} t={t} incl={balanco(t, 0.8)} chave="s03" />
      <CopoMedidor p={[COPO03[0] + xC, COPO03[1], COPO03[2]]} nivel={enche} marcas={marcas} bolha={bolha} t={t} />
      {fio > 0.01 ? <mesh><tubeGeometry args={[curva, 40, 0.0035 * fio, 8, false]} /><meshPhysicalMaterial color={CX.ambar} roughness={0.1} clearcoat={1} emissive={CX.ambarF} emissiveIntensity={0.25} /></mesh> : null}
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — close lateral da bexiga com a ESCALA de vidro e o SINO; o líquido sobe; o sino acende em coral e vibra 3 vezes;
// o espaço vazio acima pulsa em menta
// =====================================================================================================================
export const S04: React.FC = () => {
  const { t } = useP(4), b = B.s04;
  const entra = mola(t, b.entra - 0.25, 0.6), dx = 0.18 * (1 - entra);
  const nivel = 0.12 + 0.36 * sst(t, b.sobe, b.sobe + 0.75);
  const sino = sst(t, b.sino - 0.05, b.sino + 0.12) * (0.75 + 0.25 * Math.max(pulso(t, b.sino, 0.2), pulso(t, b.sino + 0.19, 0.2), pulso(t, b.sino + 0.47, 0.2)));
  const vib = 0.18 * (tremor(t, b.sino, 0.17, 2) + tremor(t, b.sino + 0.19, 0.25, 2.5) + tremor(t, b.sino + 0.47, 0.3, 3));
  const menta = sst(t, b.vazio - 0.05, b.vazio + 0.1) * (0.55 + 0.45 * Math.sin((2 * PI * (t - b.vazio)) / 0.5) ** 2);
  const cam = camMM([0.02 + 0.03 * lin(t, 6.9, 9.7), 0.36, 1.22 - 0.05 * lin(t, 6.9, 9.7)], [0.03, 0.3, 0], 50);
  const lista: L = [[b.texto, "A VONTADE APARECE", "coral", 330], [b.vazio, "BEM ANTES DE ENCHER", "menta", 330]];
  const yL = yNivel(nivel);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.3, 0]} area={0.8} chave={1.05} amb={0.75} nevoa={[2, 8]}>
      <Palco raio={2.4} />
      <group position={[-dx, 0, 0]}>
        <Bexiga p={[-0.06, 0.36, 0]} s={1.1} nivel={nivel} t={t} incl={balanco(t, 0.7)} chave="s04" brilho={0.0} />
        {/* o espaço vazio acima do líquido pulsa em menta (casca interna menta acima do nível) */}
        {menta > 0.01 ? <mesh position={[-0.06, 0.36 + (yL + (BX.Ry * 0.94 - yL) / 2) * 1.1, 0]} scale={[BX.R * 1.0, Math.max(0.01, (BX.Ry * 0.94 - yL) * 1.1 / 2), BX.R * 1.0]}><sphereGeometry args={[1, 32, 16]} /><meshBasicMaterial color={CX.menta} transparent opacity={0.22 * menta} depthWrite={false} /></mesh> : null}
      </group>
      <Escala p={[0.24 + dx * 1.3, 0.0, 0.02]} nivel={nivel} sino={sino} vib={vib} />
      <pointLight position={[0.24, 0.5, 0.1]} color={CX.coral} intensity={0.35 * sino} distance={0.6} decay={2} />
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — a bexiga cheia e o MARTELO de borracha: a parede afunda 30 px e volta (mola 0,5) sem rachar; NÃO + visto menta
// =====================================================================================================================
export const S05: React.FC = () => {
  const { t } = useP(5), b = B.s05;
  const entra = mola(t, b.entra - 0.22, 0.6), dy = -0.1 * (1 - entra);
  // martelo: entra pela esquerda, recua e bate em 10,55 s, volta
  const vai = sua(t, b.martelo - 0.3, b.martelo - 0.02), volta = sst(t, b.martelo + 0.05, b.martelo + 0.4), sai = sst(t, b.martelo + 0.45, b.martelo + 0.9);
  const xM = mix(-0.75, -0.27, vai) - 0.1 * volta - 0.5 * sai, ang = -0.5 + 0.5 * vai - 0.3 * volta;
  const amassa = t >= b.martelo ? 0.02 * (1 - mola(t, b.martelo, 0.55, 0.5)) * Math.min(1, (t - b.martelo) * 60 / 2) : 0;
  const agita = 1 + 2 * pulso(t, b.martelo, 0.6) + 1.5 * pulso(t, b.balanca, 0.6);
  const av = sua(t, b.balanca, b.balanca + 0.4);
  const cam = camMM([-0.1, 0.4, 1.4 - 0.08 * av - 0.04 * lin(t, 9.7, 11.6)], [-0.1, 0.37, 0], 35);
  const lista: L = [[b.texto, "ESTOURA?", "coral", 330], [b.nao, "NÃO", "menta", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.35, 0]} area={0.8} chave={1.05} amb={0.75} nevoa={[2, 8]}>
      <Palco raio={2.4} />
      <Bexiga p={[0, 0.37 + dy, 0]} s={1.35} nivel={0.97} estica={0.85} t={t} incl={balanco(t, agita)} ondas={0.0008 * agita} amassa={amassa > 1e-4 ? { d: [-1, 0.05, 0.1], k: amassa } : null} brilho={0.6 * Math.sin(PI * lin(t, b.entra - 0.1, b.entra + 0.55))} faixa={mix(-0.16, 0.16, lin(t, b.entra - 0.1, b.entra + 0.55))} chave="s05" />
      <Martelo p={[xM - 0.12, 0.38, 0.02]} rot={[0, 0, ang]} />
    </CenaB>
    <Svg>{t >= b.nao ? <Visto x={760} y={560} s={1.3} k={tr(t, b.nao, 12)} /> : null}</Svg>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — a PELVE de vidro com a bexiga dentro; o BLOCO de concreto cai, a pelve racha em 3 linhas brancas; uma gota escorre
// =====================================================================================================================
export const S06: React.FC = () => {
  const { t } = useP(6), b = B.s06;
  const entra = mola(t, b.entra - 0.22, 0.6), dy = -0.12 * (1 - entra);
  const desce = sua(t, b.cai - 0.1, b.cai + 0.3), toca = c01((t - (b.impacto - 0.07)) / 0.07) ** 2;
  const yB = mix(1.25, 0.29, desce) - 0.035 * toca + 0.006 * (t > b.impacto ? Math.sin((2 * PI * (t - b.impacto)) / 0.3) * Math.exp(-(t - b.impacto) * 7) : 0);
  const rachas = [0, 1, 2].map((i) => (t >= b.impacto + 0.02 ? c01((t - b.impacto - 0.02 - i * 0.03) / (20 / 60)) : 0));
  const pg = lin(t, b.gota, b.gota + 0.55), g0 = RACHAS[1].getPointAt(Math.min(0.999, 0.1 + 0.6 * pg));
  const cam = camMM([0.75 - 0.08 * lin(t, 11.6, 13.9), 0.85, 1.7 - 0.1 * lin(t, 11.6, 13.9)], [0, 0.22, 0], 50);
  const lista: L = [[b.texto, "SÓ EM ACIDENTE GRAVE", "coral", 330], [b.gota, "RARO", "coral", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.15, 0]} area={0.9} chave={1.05} amb={0.75} nevoa={[2, 9]}>
      <Palco raio={2.6} />
      <group position={[0, 0.16 + dy, 0]}>
        <Pelve p={[0, 0, 0]} rachas={rachas}>
          <Bexiga p={[0, -0.02, -0.02]} s={0.62} nivel={0.6} t={t} incl={balanco(t, 1 + 2 * pulso(t, b.impacto, 0.5))} chave="s06" />
          {pg > 0 && pg < 1 ? <GotasAmbar n={1} g={() => ({ p: [g0.x * 1.012, g0.y, g0.z * 1.012], r: 0.009, alonga: 1.4, s: Math.min(1, pg * 6) * (1 - c01((pg - 0.85) / 0.15)) })} chave="s06" /> : null}
        </Pelve>
      </group>
      <Bloco p={[0.0, yB, 0.13]} rot={[0.08, 0.3, 0.04]} />
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — MOMENTO-CHAVE: macro das FIBRAS do músculo (85 mm). A bola âmbar empurra, as fibras esticam, afinam e desbotam;
// o elástico velho e frouxo aparece ao lado. T2: dolly e mergulho entre as fibras esticadas.
// =====================================================================================================================
const CAM07A = camMM([-0.16, 0.13, 0.62], [0.0, 0.03, 0], 85), CAM07B = camMM([-0.03, 0.06, 0.035], [0.1, 0.035, -0.2], 40);
export const cam07 = (f: number): Cam => { const t = f / FPS, k = kTrans("T2", f), pre = 0.04 * lin(t, 13.9, 14.4); const c = mixCam(CAM07A, CAM07B, k); return { ...c, pos: [c.pos[0] + pre * (1 - k), c.pos[1], c.pos[2] - pre * (1 - k)] }; };
export const S07: React.FC = () => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f);
  const empurra = sua(t, b.empurra, b.empurra + 0.5), estica = sst(t, b.empurra, b.empurra + 0.5);
  const desbota = 0.25 * estica + 0.75 * sst(t, b.palida - 0.05, b.palida + 0.35), mole = sst(t, b.palida, b.palida + 0.4);
  const entra = (i: number) => mola(t, b.fibras - 0.5 + (i * 1.5) / 60, 0.45);
  const yBola = mix(-0.2, -0.1, empurra) + 0.004 * mole * onda(t, PER.p96);
  const lista: L = [[b.texto, "O MÚSCULO ESTICA", "coral", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0, 0]} area={0.5} chave={1.0} amb={0.8} rim={1.1} near={0.002} far={10} nevoa={[0.6, 4]}>
      <Palco raio={2} y={-0.32} />
      <Fibras empurra={empurra} estica={estica} desbota={desbota} mole={mole} t={t} entra={entra} />
      <mesh position={[0, yBola, 0]} castShadow><sphereGeometry args={[0.1, 48, 32]} /><meshPhysicalMaterial color={CX.ambar} roughness={0.12} clearcoat={1} emissive={CX.ambarF} emissiveIntensity={0.25} sheen={0.6} sheenColor={CX.ambarL} /></mesh>
      {/* a comparação: elástico novo (sempre) e o velho, frouxo, que aparece em 15,10 s */}
      <Elastico p={[0.16, 0.12, 0.05]} rot={[0.3, -0.4, 0.15]} s={mola(t, b.fibras - 0.2, 0.5)} t={t} />
      <Elastico p={[0.2, 0.06, -0.05]} rot={[0.3, -0.4, -0.1]} s={mola(t, b.palida - 0.05, 0.5)} velho t={t} />
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — corte lateral da bexiga: a parede aperta 3 vezes, só um fio fino sai pelo tubo; sobra uma poça no fundo
// =====================================================================================================================
const BEX08: Vec3 = [0, 0.42, 0];
export const S08: React.FC = () => {
  const { t } = useP(8), b = B.s08;
  const entra = mola(t, b.entra - 0.25, 0.6), dx = -0.2 * (1 - entra);
  const ap = [0, 0.2, 0.4].reduce((a, d) => Math.max(a, pulso(t, b.aperta + d, 0.2)), 0);
  const nivel = mix(0.55, 0.13, sst(t, b.aperta, b.poca));
  const fio = c01(Math.min(lin(t, b.aperta, b.aperta + 0.08), 1 - lin(t, b.poca - 0.05, b.poca + 0.08)));
  const av = sua(t, b.avanca, b.avanca + 0.45);
  const cam = camMM([mix(-0.1, 0.06, lin(t, 16.2, 18.7)), 0.4 - 0.08 * av, 1.0 - 0.08 * av], [mix(-0.04, 0.03, lin(t, 16.2, 18.7)), 0.36 - 0.06 * av, 0], 50);
  const yS = BEX08[1] + (Y_FUNDO - 0.08) * 1.3;
  const lista: L = [[b.texto, "MAIS DIFÍCIL ESVAZIAR", "coral", 330], [b.poca, "SOBRA XIXI", "ambar", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.35, 0]} area={0.8} chave={1.05} amb={0.8} nevoa={[2, 8]}>
      <Palco raio={2.4} />
      <group position={[dx, 0, 0]}>
        <Bexiga p={BEX08} s={1.3} nivel={nivel} t={t} incl={balanco(t, 0.6 + 1.5 * pulso(t, b.avanca, 0.6))} aperta={ap} corte chave="s08" />
        {fio > 0.01 ? <mesh position={[BEX08[0], yS - 0.14 * fio, 0]}><cylinderGeometry args={[0.0028, 0.0022, 0.28 * fio, 10]} /><meshPhysicalMaterial color={CX.ambar} roughness={0.1} clearcoat={1} emissive={CX.ambarF} emissiveIntensity={0.25} /></mesh> : null}
      </group>
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — close da POÇA no fundo da bexiga (corte): micróbios caem, pousam e se dividem (2, 4…); a poça fica esverdeada
// =====================================================================================================================
const BEX09: Vec3 = [0, 0.42, 0], S09E = 1.3, YP09 = BEX09[1] + yNivel(0.13) * S09E;
/** os micróbios da poça: [x, z] de pouso, hora de cair, hora de dividir (-1 = não), eixo */
const POUSO: [number, number, number, number][] = [[-0.03, -0.02, 19.6, 20.0], [0.035, -0.035, 19.72, 20.55], [0.0, -0.06, 19.85, 20.62], [-0.05, -0.07, 20.45, -1], [0.06, -0.08, 20.5, -1], [-0.015, -0.1, 20.58, 20.85]];
export const S09: React.FC = () => {
  const { t } = useP(9), b = B.s09;
  const entra = mola(t, b.entra - 0.25, 0.6), dy = -0.08 * (1 - entra);
  const verde = sst(t, b.verde, b.verde + 0.45);
  const cam = camMM([mix(-0.05, 0.03, lin(t, 18.7, 21)), YP09 + 0.26, 0.44 - 0.04 * lin(t, 18.7, 21)], [0, YP09 - 0.02, -0.06], 50);
  const m = (i: number): Micro | null => {
    // 6 de pouso + as metades das divisões em 4 (a 1ª divide em 2 em 20,00 e cada metade de novo em 20,28)
    if (i < 6) { const [x, z, tc, td] = POUSO[i], u = lin(t, tc, tc + 0.4); if (t < tc - 0.01) return null; const y = mix(YP09 + 0.18, YP09 + 0.01, sua(t, tc, tc + 0.4)) + 0.002 * onda(t, PER.p96, i);
      if (i === 0 && t >= 20.28) return null; return { p: [x, y, z], r: 0.011, tipo: i % 3 === 2 ? 1 : 0, dir: [1, 0, 0.3], div: td > 0 ? mola(t, td, 0.5, 0.5) : 0, s: c01(u * 4), fase: i }; }
    if (i < 8) { if (t < 20.28) return null; const sg = i === 6 ? -1 : 1, x = POUSO[0][0] + sg * 0.011 * 1.05 * 0.96, z = POUSO[0][1] + sg * 0.011 * 1.05 * 0.29; return { p: [x, YP09 + 0.01, z], r: 0.011, tipo: 0, dir: [-0.3, 0, 1], div: mola(t, 20.28, 0.5, 0.5), fase: i }; }
    return null;
  };
  const lista: L = [[b.texto, "BACTÉRIA", "germe", 330], [b.verde, "NA POÇA", "ambar", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, YP09, 0]} area={0.4} chave={1.05} amb={0.8} near={0.005} nevoa={[1, 6]}>
      <Palco raio={2.4} />
      <group position={[0, dy, 0]}>
        <Bexiga p={BEX09} s={S09E} nivel={0.13} t={t} incl={balanco(t, 0.5)} corte chave="s09" />
        <Microbios n={8} m={m} t={t} cilios={10} brilho={0.35} perPulso={PER.p96} perCilio={PER.p30} />
        {verde > 0.01 ? <mesh position={[0, YP09 + 0.0015, -0.04]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.1, 40, PI, PI]} /><meshBasicMaterial color={CX.germe} transparent opacity={0.32 * verde} depthWrite={false} /></mesh> : null}
      </group>
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — o tubo sobe da bexiga até o RIM; os micróbios sobem em fila. T3: dolly vertical seguindo-os até o rim (coral)
// =====================================================================================================================
const BEX10: Vec3 = [0, 0, 0], S10E = 2;
const TUBO10 = new THREE.CatmullRomCurve3([[0.25, 0.54, -0.07], [0.27, 0.9, -0.08], [0.24, 1.3, -0.1], [0.3, 1.7, -0.12], [0.38, 1.98, -0.12]].map((v) => new THREE.Vector3(...(v as Vec3))));
const RIM10: Vec3 = [0.48, 2.22, -0.13];
/** subida: 0,1 m de deriva lenta antes (21,00–21,60) + 1,7 m com a curva pedida = 1,8 m */
const Y10 = (f: number) => { const t = f / FPS; return deriva(t, 21.0, 21.45, 21.75, 0.15) + 1.69 * kTrans("T3", f); };
export const cam10 = (f: number): Cam => { const y = Y10(f), t = f / FPS; return camMM([-0.55 + 0.08 * (y / 1.8), 0.25 + y, 1.1 + 0.02 * onda(t, PER.p240)], [0.25 + 0.15 * (y / 1.8), 0.2 + y * 1.03, -0.1], 50); };
export const S10: React.FC = () => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f);
  const coral = sst(t, b.rim, b.rim + 0.35) * (0.7 + 0.3 * Math.max(pulso(t, b.pulsa, 0.35), pulso(t, b.pulsa + 0.33, 0.35)));
  const N = 12;
  const m = (i: number): Micro | null => {
    // cada micróbio: sai da poça (fundo), sobe pela parede até a boca do tubo e segue pelo tubo; velocidade constante
    const v = 0.5, s0 = -0.35 - i * 0.075 + v * (t - 21.0);
    if (s0 < -0.5) return null;
    let p: Vec3;
    if (s0 < 0) { const u = c01((s0 + 0.5) / 0.5); p = [mix(0.0, 0.25, u), mix(-0.24, 0.54, u), mix(0.05, -0.07, u)]; }
    else { const u = Math.min(1, s0 / 1.7), q = TUBO10.getPointAt(u); p = [q.x, q.y, q.z]; if (u >= 1) { const w = Math.min(0.12, (s0 - 1.7) * 0.4); p = [RIM10[0] - 0.08 + w * Math.cos(i), RIM10[1] - 0.12 + w * Math.sin(i * 1.7), RIM10[2] + 0.02]; } }
    return { p, r: 0.024, tipo: i % 3 === 1 ? 1 : 0, dir: [0.2, 1, 0], s: c01((s0 + 0.5) * 6), fase: i * 0.7 };
  };
  const lista: L = [[b.texto, "INFECÇÃO URINÁRIA", "coral", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0.2, 1.0, 0]} area={1.6} chave={1.0} amb={0.8} rim={0.9} near={0.01} nevoa={[3, 12]}>
      <Palco raio={3.2} y={-0.36} />
      <Bexiga p={BEX10} s={S10E} nivel={0.14} t={t} incl={balanco(t, 0.5)} chave="s10" />
      <Tubo curva={TUBO10} r={0.042} chave="s10" casca />
      <Rim p={RIM10} s={0.2} rot={[0, 0.2, 0.15]} coral={coral} />
      <Microbios n={N} m={m} t={t} cilios={10} brilho={0.38} perPulso={PER.p96} perCilio={PER.p30} />
      <pointLight position={[RIM10[0], RIM10[1], RIM10[2] + 0.3]} color={CX.coral} intensity={0.8 * coral} distance={1.2} decay={2} />
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — A VIRADA: o CÉREBRO de vidro lilás e a bexiga ligados por um FIO de luz manteiga; zoom-punch 1,10 → 1,00
// =====================================================================================================================
const FIO11 = new THREE.CatmullRomCurve3([[0.0, 0.71, 0.03], [0.07, 0.64, 0.06], [-0.05, 0.57, 0.07], [0.04, 0.5, 0.06], [0.0, 0.44, 0.03]].map((v) => new THREE.Vector3(...(v as Vec3))));
export const S11: React.FC = () => {
  const { t } = useP(11), b = B.s11;
  const punch = 1 + 0.1 * (1 - bezTrans(c01((t - b.punch) * 60 / 12)));
  const p1 = lin(t, b.pulso, b.pulso + 0.45), p2 = lin(t, b.texto2 + 0.05, b.texto2 + 0.5), p3 = lin(t, 25.05, 25.5);
  const pulsosFio = [p1, p2, p3].filter((u) => u > 0 && u < 1);
  const cerebro = 0.2 + 0.8 * Math.max(pulso(t, b.texto2, 0.5), 0.5 * pulso(t, b.pulso - 0.1, 0.3)) + 0.12 * onda(t, PER.p96);
  const resp = Math.sin(PI * lin(t, b.responde, b.responde + 0.55));
  const av = sua(t, b.responde, b.responde + 0.5);
  const cam = camMM([0.0, 0.58, 1.3 - 0.08 * av - 0.03 * lin(t, 23.55, 26.2)], [0, 0.53, 0], 50);
  const lista: L = [[b.texto, "A VIRADA", "mant", 330], [b.texto2, "SUA BEXIGA APRENDE", "mant", 330]];
  return (<AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: "540px 960px" }}>
    <CenaB cam={cam} alvo={[0, 0.45, 0]} area={0.9} chave={0.95} amb={0.75} nevoa={[2, 9]}>
      <Palco raio={2.6} />
      <Cerebro p={[0, 0.81, 0]} s={0.11} rot={[0.1, 0.5, 0]} pulso={cerebro} />
      <Bexiga p={[0, 0.3, 0]} s={0.8} nivel={0.5} t={t} incl={balanco(t, 0.6)} brilho={0.15 + 0.85 * resp} faixa={mix(-0.16, 0.16, lin(t, b.responde, b.responde + 0.55))} corBrilho={CX.mant} chave="s11" />
      <FioLuz curva={FIO11} chave="s11" r={0.0032} forca={0.4 + 0.6 * Math.max(...[p1, p2, p3].map((u) => Math.sin(PI * u)))} pulsos={pulsosFio} />
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};
export { hash, Y_FUNDO, perfil, FIBRA, DW };
